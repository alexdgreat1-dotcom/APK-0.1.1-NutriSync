import { useMemo } from 'react';
import { ActivityLevel, Gender } from '../types';
import { calculateBMR, calculateTDEE } from '../services/metabolicService';

interface MetabolicEngineParams {
  weight: number;
  height: number;
  age: number;
  gender: Gender;
  bodyFatPercentage?: number;
  activityLevel: ActivityLevel;
  weeklyExerciseCalories: number;
  goalAdjustment: number;
}

interface MetabolicStats {
  bmr: number;
  tdee: number;
  target: number;
}

/**
 * Pure, memoized metabolic calculation (BMR -> NEAT TDEE -> goal-adjusted target).
 * Recomputes only when an actual input changes, so any screen driving these
 * params (activity level, steps-derived activity, goal) stays reactive for free.
 */
export const useMetabolicEngine = ({
  weight,
  height,
  age,
  gender,
  bodyFatPercentage,
  activityLevel,
  weeklyExerciseCalories,
  goalAdjustment,
}: MetabolicEngineParams): MetabolicStats => {
  return useMemo(() => {
    const bmr = calculateBMR(weight, height, age, gender, bodyFatPercentage);
    const baseTdee = calculateTDEE(bmr, activityLevel);
    const exerciseDaily = weeklyExerciseCalories / 7;
    const totalTdee = baseTdee + exerciseDaily;
    const target = totalTdee + goalAdjustment;

    return {
      bmr: Math.round(bmr),
      tdee: Math.round(totalTdee),
      target: Math.round(target),
    };
  }, [weight, height, age, gender, bodyFatPercentage, activityLevel, weeklyExerciseCalories, goalAdjustment]);
};
