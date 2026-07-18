

import { Goal, Macronutrients, Gender, ActivityLevel, UserProfile } from '../types';

/**
 * Calculates BMR using Dual-Model approach:
 * 1. Katch-McArdle (Preferred): Used if bodyFat is provided. Highly accurate for lean mass.
 * 2. Mifflin-St Jeor (Fallback): Used if bodyFat is unknown. Good for general population.
 */
export const calculateBMR = (
  weight: number,
  height: number,
  age: number,
  gender: Gender,
  bodyFat?: number
): number => {
  if (bodyFat && bodyFat > 0) {
    // Katch-McArdle Formula: 370 + (21.6 * Lean Body Mass [kg])
    const leanBodyMass = weight * (1 - (bodyFat / 100));
    return 370 + (21.6 * leanBodyMass);
  } else {
    // Mifflin-St Jeor Formula
    if (gender === Gender.Male) {
      // (10 × weight) + (6.25 × height) - (5 × age) + 5
      return (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
      // (10 × weight) + (6.25 × height) - (5 × age) - 161
      return (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }
  }
};

/**
 * Calculates Baseline TDEE (NEAT) based on BMR and Non-Exercise Activity Level.
 * Exercise calories should be added separately (Two-Part System).
 */
export const calculateTDEE = (bmr: number, activityLevel: ActivityLevel): number => {
  let neatFactor = 1.2;
  switch (activityLevel) {
    case ActivityLevel.Sedentary: neatFactor = 1.2; break; // Desk job, little movement
    case ActivityLevel.LightlyActive: neatFactor = 1.375; break; // Standing, light chores
    case ActivityLevel.ModeratelyActive: neatFactor = 1.55; break; // Active job
    case ActivityLevel.Active: neatFactor = 1.725; break; // Physical job
    case ActivityLevel.VeryActive: neatFactor = 1.9; break; // Heavy labor
  }
  return Math.round(bmr * neatFactor);
};

/**
 * Generates Macronutrient Profile based on weight, goal, and daily calories.
 * Logic:
 * 1. Protein: 2.0g/kg for Muscle Definition/Accelerated Loss (preserve muscle), 1.8g/kg otherwise.
 * 2. Fats: 25% of Total Calories.
 * 3. Carbs: Remainder.
 */
export const calculateMacronutrients = (
  dailyCalories: number,
  weight: number,
  goal: Goal
): Macronutrients => {
  // 1. Protein Logic
  let proteinFactor = 1.8;
  // High protein for Muscle Definition or Accelerated Loss to preserve lean mass
  if (goal === Goal.MuscleDefinition || goal === Goal.LoseWeightAccelerated) {
    proteinFactor = 2.0;
  }
  
  const proteinGrams = Math.round(weight * proteinFactor);
  const proteinKcal = proteinGrams * 4;

  // 2. Fats Logic (25% of Total)
  const fatKcal = dailyCalories * 0.25;
  const fatGrams = Math.round(fatKcal / 9);

  // 3. Carbs Logic (The Balance)
  const remainingKcal = dailyCalories - (proteinKcal + fatKcal);
  // Ensure carbs don't go negative
  const carbGrams = Math.max(0, Math.round(remainingKcal / 4));

  return {
    protein: proteinGrams,
    fats: fatGrams,
    carbs: carbGrams
  };
};

/**
 * Recalculates the entire profile based on new biometric data (e.g., from sync).
 */
export const recalculateProfileOnSync = (
  currentProfile: UserProfile,
  newWeight: number,
  newBodyFat?: number
): UserProfile => {
  const bmr = calculateBMR(
    newWeight,
    currentProfile.height,
    currentProfile.age,
    currentProfile.gender,
    newBodyFat
  );

  const tdee = calculateTDEE(bmr, currentProfile.activityLevel);

  let dailyGoal = tdee;
  // Adjusted deficits based on new safer goals
  switch (currentProfile.goal) {
    case Goal.LoseWeightAccelerated: dailyGoal -= 1000; break; // -1000 (Requires Safety Floor)
    case Goal.LoseWeightSustainable: dailyGoal -= 550; break;  // -550
    case Goal.MuscleDefinition: dailyGoal -= 300; break;       // -300 (Recomp)
    case Goal.Maintain: dailyGoal = tdee; break;
    case Goal.GainMuscle: dailyGoal += 500; break;
  }

  // Safety floor check for Accelerated Loss (and general safety)
  if (currentProfile.gender === Gender.Male && dailyGoal < 1500) dailyGoal = 1500;
  if (currentProfile.gender === Gender.Female && dailyGoal < 1200) dailyGoal = 1200;

  const roundedDailyGoal = Math.round(dailyGoal);
  const macros = calculateMacronutrients(roundedDailyGoal, newWeight, currentProfile.goal);

  return {
    ...currentProfile,
    weight: newWeight,
    bodyFatPercentage: newBodyFat,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    dailyCalorieGoal: roundedDailyGoal,
    macros
  };
};

/**
 * ADM Service (Mock): Adjusts TEE based on historical data.
 */
export const performWeeklyAdjustment = (
  currentProfile: UserProfile,
  avgIntake: number,
  weightTrend: number // negative if losing, positive if gaining
): UserProfile => {
  // Simplified regression logic
  let adjustedTdee = currentProfile.tdee;

  if (currentProfile.goal === Goal.MuscleDefinition && weightTrend >= 0) {
     // Not losing weight despite goal -> Lower TDEE estimate
     adjustedTdee = Math.round(adjustedTdee * 0.95);
  }

  // Recalculate goal based on new TDEE
  let dailyGoal = adjustedTdee;
  if (currentProfile.goal === Goal.MuscleDefinition) dailyGoal -= 300;
  else if (currentProfile.goal === Goal.LoseWeightSustainable) dailyGoal -= 550;
  
  const macros = calculateMacronutrients(dailyGoal, currentProfile.weight, currentProfile.goal);

  return {
    ...currentProfile,
    tdee: adjustedTdee,
    dailyCalorieGoal: dailyGoal,
    macros
  };
};