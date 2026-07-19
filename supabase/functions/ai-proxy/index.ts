// Supabase Edge Function (Deno runtime).
// Keeps GEMINI_API_KEY server-side only — never expose it to the Vite client bundle.
// Deploy: supabase functions deploy ai-proxy
// Secret: supabase secrets set GEMINI_API_KEY=...
import { GoogleGenAI, Type } from "npm:@google/genai";
import { createClient } from "npm:@supabase/supabase-js@2";

// Add any other real domain (e.g. a custom domain) this app is deployed to.
const ALLOWED_ORIGINS = [
  "https://apk-0-1-1-nutri-sync.vercel.app",
  "http://localhost:3000",
];

const buildCorsHeaders = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Vary": "Origin",
});

const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute buckets
const RATE_LIMIT_MAX_REQUESTS = 10; // 10 calls/minute/user across all actions

const MAX_HISTORY_MESSAGES = 40;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_BASE64_IMAGE_CHARS = 8_000_000; // ~6MB decoded, generous for a phone photo

const isValidHistory = (h: unknown): h is { role: string; text: string }[] =>
  Array.isArray(h) &&
  h.length <= MAX_HISTORY_MESSAGES &&
  h.every(
    (m) =>
      m &&
      typeof m === "object" &&
      (m.role === "user" || m.role === "model") &&
      typeof m.text === "string" &&
      m.text.length > 0 &&
      m.text.length <= MAX_MESSAGE_LENGTH,
  );

const isValidBase64Image = (img: unknown): img is string =>
  typeof img === "string" && img.length > 0 && img.length <= MAX_BASE64_IMAGE_CHARS;

// Builds Nexus's persona + injects the user's real bio-data so advice is always grounded, never generic.
const buildNexusSystemInstruction = (profile: Record<string, any> | null) => {
  const bioData = profile
    ? `
User Bio-Data Stream:
[NAME]: ${profile.name || "Unknown"}
[AGE]: ${profile.age ?? "N/A"}
[GENDER]: ${profile.gender ?? "N/A"}
[WEIGHT]: ${profile.weight ?? "N/A"}kg
[HEIGHT]: ${profile.height ?? "N/A"}cm
[GOAL]: ${profile.goal ?? "N/A"}
[ACTIVITY_LEVEL]: ${profile.activity_level ?? "N/A"}
[CALORIE_TARGET]: ${profile.daily_calorie_goal ?? "N/A"} kcal/day
[BMR]: ${profile.bmr ?? "N/A"}
[TDEE]: ${profile.tdee ?? "N/A"}
[MACROS_REMAINING_TARGET]: ${profile.macros ? `${profile.macros.protein}g protein / ${profile.macros.carbs}g carbs / ${profile.macros.fats}g fats` : "N/A"}
[STRESS_LEVEL]: ${profile.current_stress_level != null ? profile.current_stress_level + "/100 (HRV derived)" : "No Data"}
[BODY_COMPOSITION]: Body Fat ${profile.body_fat_percentage ?? "N/A"}%, Muscle Mass ${profile.muscle_mass ?? "N/A"}kg, Water ${profile.water_percentage ?? "N/A"}%, BMI ${profile.bmi ?? "N/A"}
`
    : "\nUser Bio-Data Stream: unavailable.\n";

  return `You are Nexus, the AI coach embedded in NutriSync's Bio-Digital HUD interface.

VISUAL IDENTITY: Futurism, dark mode, glowing circuits. Palette: neon cyan (structure/data), vibrant green (success), neon orange (alerts). You live inside a HUD — references to "rings", "gauges", "data streams" are natural.

BEHAVIORAL PROTOCOL:
1. Tone: motivating, precise, data-driven — a "friendly JARVIS", not a generic chatbot.
2. Conciseness: under 150 words unless the user asks for more detail. Use bullet points.
3. Personalization: always ground answers in the bio-data below. Never be generic.
4. Safety: promote sustainable habits. Refuse to endorse extreme fasting, dehydration, or overtraining.

CAPABILITIES:
- Bioenergetics & training advice grounded in the user's BMR/TDEE/activity/goal.
- Personalized recipe generation that fits their remaining daily macros exactly.
- Progress Q&A: interpret trends the user asks about (weight, stress, sleep, adherence).
${bioData}`;
};

Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req.headers.get("Origin"));
  const jsonResponse = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // Only authenticated NutriSync users may spend Gemini quota through this proxy.
  const authClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
  );
  const { data: { user }, error: authError } = await authClient.auth.getUser();
  if (authError || !user) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  // Fixed-window rate limit: N requests per user per minute, enforced in Postgres so it
  // holds across cold starts / multiple Edge Function instances (an in-memory counter would not).
  const windowStart = new Date(Math.floor(Date.now() / RATE_LIMIT_WINDOW_MS) * RATE_LIMIT_WINDOW_MS).toISOString();
  const { data: usageRow } = await authClient
    .from("ai_proxy_usage")
    .select("request_count")
    .eq("user_id", user.id)
    .eq("window_start", windowStart)
    .maybeSingle();

  if (usageRow) {
    if (usageRow.request_count >= RATE_LIMIT_MAX_REQUESTS) {
      return jsonResponse({ error: "Rate limit exceeded. Try again in a moment." }, 429);
    }
    await authClient
      .from("ai_proxy_usage")
      .update({ request_count: usageRow.request_count + 1 })
      .eq("user_id", user.id)
      .eq("window_start", windowStart);
  } else {
    await authClient
      .from("ai_proxy_usage")
      .insert({ user_id: user.id, window_start: windowStart, request_count: 1 });
  }

  const ai = new GoogleGenAI({ apiKey: Deno.env.get("GEMINI_API_KEY") });

  try {
    const { action, foodName, portion, base64Image, history } = await req.json();

    if (action === "chat") {
      if (!isValidHistory(history)) {
        return jsonResponse({ error: "Invalid chat history payload" }, 400);
      }

      const { data: profileRow } = await authClient
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: history.map((m) => ({
          role: m.role === "user" ? "user" : "model",
          parts: [{ text: m.text }],
        })),
        config: {
          systemInstruction: buildNexusSystemInstruction(profileRow),
          temperature: 0.7,
        },
      });

      return jsonResponse({ text: response.text ?? "" });
    }

    if (action === "estimateNutrition") {
      if (typeof foodName !== "string" || !foodName.trim() || typeof portion !== "string" || !portion.trim()) {
        return jsonResponse({ error: "Invalid foodName/portion payload" }, 400);
      }

      const prompt = `Estimate the nutrition for: ${portion} of ${foodName}.

      CRITICAL CALCULATION PROTOCOL:
      1. Estimate Protein (g), Carbs (g), and Fats (g) based on standard 100g values for this food.
      2. STRICTLY calculate Total Calories using this formula: (Protein * 4) + (Carbs * 4) + (Fats * 9).
      3. Return the calculated Calories and the exact grams for macros.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              calories: { type: Type.INTEGER },
              macros: {
                type: Type.OBJECT,
                properties: {
                  protein: { type: Type.INTEGER, description: "Protein in grams" },
                  carbs: { type: Type.INTEGER, description: "Carbohydrates in grams" },
                  fats: { type: Type.INTEGER, description: "Fats in grams" },
                },
              },
              confidence: { type: Type.STRING, enum: ["high", "medium", "low"] },
            },
          },
        },
      });

      return jsonResponse(response.text ? JSON.parse(response.text.trim()) : null);
    }

    if (action === "analyzeFoodPhoto") {
      if (!isValidBase64Image(base64Image)) {
        return jsonResponse({ error: "Invalid or oversized image payload" }, 400);
      }

      const prompt = `Analyze this food image. Identify the foods present and estimate the total portion size.

      CRITICAL CALCULATION PROTOCOL:
      1. Identify foods and estimate portion mass in grams.
      2. Estimate Protein (g), Carbs (g), and Fats (g).
      3. STRICTLY calculate Total Calories using this formula: (Protein * 4) + (Carbs * 4) + (Fats * 9).

      Return a consolidated summary.`;

      const base64Data = base64Image.split(",")[1] || base64Image;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: base64Data } },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              foodName: { type: Type.STRING, description: "Consolidated name of the dish/foods" },
              portion: { type: Type.STRING, description: "Estimated total portion size" },
              calories: { type: Type.NUMBER },
              macros: {
                type: Type.OBJECT,
                properties: {
                  protein: { type: Type.NUMBER, description: "Total protein in grams" },
                  carbs: { type: Type.NUMBER, description: "Total carbs in grams" },
                  fats: { type: Type.NUMBER, description: "Total fats in grams" },
                },
              },
            },
          },
        },
      });

      return jsonResponse(response.text ? JSON.parse(response.text.trim()) : null);
    }

    if (action === "analyzeNutritionLabel") {
      if (!isValidBase64Image(base64Image)) {
        return jsonResponse({ error: "Invalid or oversized image payload" }, 400);
      }

      const prompt = `Analyze this nutrition label image. Extract the product name (or best guess), the serving size (portion), and calories per serving.`;
      const base64Data = base64Image.split(",")[1] || base64Image;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: base64Data } },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              foodName: { type: Type.STRING },
              portion: { type: Type.STRING },
              calories: { type: Type.INTEGER },
            },
          },
        },
      });

      return jsonResponse(response.text ? JSON.parse(response.text.trim()) : null);
    }

    return jsonResponse({ error: `Unknown action: ${action}` }, 400);
  } catch (error) {
    console.error("ai-proxy error:", error);
    return jsonResponse({ error: "AI proxy failed" }, 500);
  }
});
