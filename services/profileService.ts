import { supabase } from './supabaseClient';
import {
  ActivityLevel,
  Gender,
  Goal,
  Macronutrients,
  NotificationPreferences,
  SecurityPreferences,
  UserProfile,
  UserUnits,
} from '../types';

interface ProfileRow {
  id: string;
  name: string;
  email: string;
  age: number | null;
  gender: string | null;
  weight: number | null;
  height: number | null;
  body_fat_percentage: number | null;
  muscle_mass: number | null;
  water_percentage: number | null;
  bmi: number | null;
  language: string;
  activity_level: string | null;
  disciplines: string[];
  custom_discipline: string | null;
  goal: string | null;
  bmr: number | null;
  tdee: number | null;
  daily_calorie_goal: number | null;
  macros: Macronutrients | null;
  avatar_id: string;
  custom_avatar_url: string | null;
  target_weight: number | null;
  hydration_goal: number | null;
  current_stress_level: number | null;
  units: UserUnits | null;
  notifications: NotificationPreferences | null;
  security: SecurityPreferences | null;
}

const rowToProfile = (row: ProfileRow): UserProfile => ({
  name: row.name,
  email: row.email,
  age: row.age ?? 25,
  gender: (row.gender as Gender) ?? Gender.Male,
  weight: row.weight ?? 75,
  height: row.height ?? 175,
  bodyFatPercentage: row.body_fat_percentage ?? undefined,
  muscleMass: row.muscle_mass ?? undefined,
  waterPercentage: row.water_percentage ?? undefined,
  bmi: row.bmi ?? undefined,
  language: row.language,
  activityLevel: (row.activity_level as ActivityLevel) ?? ActivityLevel.ModeratelyActive,
  disciplines: row.disciplines ?? [],
  customDiscipline: row.custom_discipline ?? undefined,
  goal: (row.goal as Goal) ?? Goal.Maintain,
  bmr: row.bmr ?? 1700,
  tdee: row.tdee ?? 2200,
  dailyCalorieGoal: row.daily_calorie_goal ?? 2200,
  macros: row.macros ?? { protein: 180, carbs: 300, fats: 90 },
  avatarId: row.avatar_id,
  customAvatarUrl: row.custom_avatar_url ?? undefined,
  targetWeight: row.target_weight ?? undefined,
  hydrationGoal: row.hydration_goal ?? undefined,
  currentStressLevel: row.current_stress_level ?? undefined,
  units: row.units ?? { weight: 'kg', height: 'cm', liquids: 'L' },
  notifications: row.notifications ?? {
    push: true,
    email: true,
    mealReminders: true,
    hydrationAlerts: true,
    motivation: true,
    weeklySummary: true,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  },
  security: row.security ?? { skipBiometricsOnTrusted: false },
});

const profileToRow = (profile: Partial<UserProfile>): Record<string, unknown> => {
  const row: Record<string, unknown> = {};
  if (profile.name !== undefined) row.name = profile.name;
  if (profile.email !== undefined) row.email = profile.email;
  if (profile.age !== undefined) row.age = profile.age;
  if (profile.gender !== undefined) row.gender = profile.gender;
  if (profile.weight !== undefined) row.weight = profile.weight;
  if (profile.height !== undefined) row.height = profile.height;
  if (profile.bodyFatPercentage !== undefined) row.body_fat_percentage = profile.bodyFatPercentage;
  if (profile.muscleMass !== undefined) row.muscle_mass = profile.muscleMass;
  if (profile.waterPercentage !== undefined) row.water_percentage = profile.waterPercentage;
  if (profile.bmi !== undefined) row.bmi = profile.bmi;
  if (profile.language !== undefined) row.language = profile.language;
  if (profile.activityLevel !== undefined) row.activity_level = profile.activityLevel;
  if (profile.disciplines !== undefined) row.disciplines = profile.disciplines;
  if (profile.customDiscipline !== undefined) row.custom_discipline = profile.customDiscipline;
  if (profile.goal !== undefined) row.goal = profile.goal;
  if (profile.bmr !== undefined) row.bmr = profile.bmr;
  if (profile.tdee !== undefined) row.tdee = profile.tdee;
  if (profile.dailyCalorieGoal !== undefined) row.daily_calorie_goal = profile.dailyCalorieGoal;
  if (profile.macros !== undefined) row.macros = profile.macros;
  if (profile.avatarId !== undefined) row.avatar_id = profile.avatarId;
  if (profile.customAvatarUrl !== undefined) row.custom_avatar_url = profile.customAvatarUrl;
  if (profile.targetWeight !== undefined) row.target_weight = profile.targetWeight;
  if (profile.hydrationGoal !== undefined) row.hydration_goal = profile.hydrationGoal;
  if (profile.currentStressLevel !== undefined) row.current_stress_level = profile.currentStressLevel;
  if (profile.units !== undefined) row.units = profile.units;
  if (profile.notifications !== undefined) row.notifications = profile.notifications;
  if (profile.security !== undefined) row.security = profile.security;
  return row;
};

export interface ProfileFetchResult {
  profile: UserProfile;
  // The signup DB trigger auto-provisions a bare profiles row (name/email only) for every new
  // auth user. age/goal/bmr stay null until handleCalibrationComplete's saveProfile call in
  // App.tsx finishes onboarding — treat that as the source of truth for "has this user actually
  // finished onboarding", since rowToProfile silently fills those columns with placeholder
  // defaults (25yo, 75kg, Maintain, ...) that would otherwise look like a real profile.
  isOnboardingComplete: boolean;
}

export const fetchProfile = async (userId: string): Promise<ProfileFetchResult | null> => {
  try {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (error || !data) return null;
    const row = data as ProfileRow;
    return {
      profile: rowToProfile(row),
      isOnboardingComplete: row.age !== null && row.goal !== null && row.bmr !== null,
    };
  } catch (error) {
    console.error('fetchProfile failed:', error);
    return null;
  }
};

export const saveProfile = async (userId: string, profile: Partial<UserProfile>): Promise<boolean> => {
  try {
    const { error } = await supabase.from('profiles').update(profileToRow(profile)).eq('id', userId);
    if (error) {
      console.error('saveProfile failed:', error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.error('saveProfile failed:', error);
    return false;
  }
};
