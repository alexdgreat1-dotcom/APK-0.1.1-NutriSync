import { supabase } from './supabaseClient';

/**
 * Calls the ai-proxy Supabase Edge Function instead of the Gemini API directly.
 * GEMINI_API_KEY stays server-side; the client never sees it.
 */
const invokeAiProxy = async (body: Record<string, unknown>) => {
  const { data, error } = await supabase.functions.invoke('ai-proxy', { body });
  if (error) {
    console.error('AI proxy error:', error);
    return null;
  }
  return data;
};

export const estimateNutrition = (foodName: string, portion: string) =>
  invokeAiProxy({ action: 'estimateNutrition', foodName, portion });

export const analyzeNutritionLabel = (base64Image: string) =>
  invokeAiProxy({ action: 'analyzeNutritionLabel', base64Image });

export const analyzeFoodPhoto = (base64Image: string) =>
  invokeAiProxy({ action: 'analyzeFoodPhoto', base64Image });

export const chatWithNexus = async (history: { role: 'user' | 'model'; text: string }[]): Promise<string | null> => {
  const result = await invokeAiProxy({ action: 'chat', history });
  return result?.text ?? null;
};
