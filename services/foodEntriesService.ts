import { supabase } from './supabaseClient';
import { FoodEntry, Macronutrients } from '../types';

export type FoodEntrySource = 'manual' | 'ai_text' | 'ai_photo';

interface FoodEntryRow {
  id: string;
  user_id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  portion: string | null;
  volume_ml: number | null;
  is_beverage: boolean;
  source: FoodEntrySource;
  logged_at: string;
}

const rowToFoodEntry = (row: FoodEntryRow): FoodEntry => ({
  id: row.id,
  name: row.name,
  calories: row.calories,
  timestamp: new Date(row.logged_at),
  macros: { protein: row.protein, carbs: row.carbs, fats: row.fats },
  volumeMl: row.volume_ml ?? undefined,
  isBeverage: row.is_beverage,
});

export const addFoodEntry = async (
  userId: string,
  entry: {
    name: string;
    calories: number;
    macros: Macronutrients;
    portion?: string;
    volumeMl?: number;
    isBeverage: boolean;
    source: FoodEntrySource;
  },
): Promise<FoodEntry | null> => {
  try {
    const { data, error } = await supabase
      .from('food_entries')
      .insert({
        user_id: userId,
        name: entry.name,
        calories: entry.calories,
        protein: entry.macros.protein,
        carbs: entry.macros.carbs,
        fats: entry.macros.fats,
        portion: entry.portion ?? null,
        volume_ml: entry.volumeMl ?? null,
        is_beverage: entry.isBeverage,
        source: entry.source,
      })
      .select()
      .single();
    if (error || !data) {
      console.error('addFoodEntry failed:', error?.message);
      return null;
    }
    return rowToFoodEntry(data as FoodEntryRow);
  } catch (error) {
    console.error('addFoodEntry failed:', error);
    return null;
  }
};

// Local calendar day (not UTC) — a day "resets" for the user at their own midnight, not GMT's.
export const fetchEntriesForDate = async (userId: string, date: Date): Promise<FoodEntry[]> => {
  const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  try {
    const { data, error } = await supabase
      .from('food_entries')
      .select('*')
      .eq('user_id', userId)
      .gte('logged_at', dayStart.toISOString())
      .lt('logged_at', dayEnd.toISOString())
      .order('logged_at', { ascending: false });
    if (error || !data) {
      console.error('fetchEntriesForDate failed:', error?.message);
      return [];
    }
    return (data as FoodEntryRow[]).map(rowToFoodEntry);
  } catch (error) {
    console.error('fetchEntriesForDate failed:', error);
    return [];
  }
};

export const updateFoodEntry = async (id: string, partial: { volumeMl?: number }): Promise<boolean> => {
  try {
    const row: Record<string, unknown> = {};
    if (partial.volumeMl !== undefined) row.volume_ml = partial.volumeMl;
    const { error } = await supabase.from('food_entries').update(row).eq('id', id);
    if (error) {
      console.error('updateFoodEntry failed:', error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.error('updateFoodEntry failed:', error);
    return false;
  }
};

export const deleteFoodEntry = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase.from('food_entries').delete().eq('id', id);
    if (error) {
      console.error('deleteFoodEntry failed:', error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.error('deleteFoodEntry failed:', error);
    return false;
  }
};

// Pure helper, reused by the dashboard now and by future history/chart views later.
export const aggregateEntries = (entries: FoodEntry[]) =>
  entries.reduce(
    (totals, entry) => ({
      calories: totals.calories + entry.calories,
      protein: totals.protein + (entry.macros?.protein ?? 0),
      carbs: totals.carbs + (entry.macros?.carbs ?? 0),
      fats: totals.fats + (entry.macros?.fats ?? 0),
      waterMl: totals.waterMl + (entry.isBeverage ? entry.volumeMl ?? 0 : 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0, waterMl: 0 },
  );
