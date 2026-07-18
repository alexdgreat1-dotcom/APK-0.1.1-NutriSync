
export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other'
}

export enum ActivityLevel {
  Sedentary = 'Sedentary (Desk Job, mostly sitting)',           // 1.2
  LightlyActive = 'Lightly Active (Standing/Walking job)', // 1.375
  ModeratelyActive = 'Moderately Active (Active Job, Chores)', // 1.55
  Active = 'Active (Physical Job, Construction)',               // 1.725
  VeryActive = 'Very Active (Heavy Manual Labor)'         // 1.9
}

export enum Goal {
  LoseWeightSustainable = 'Sustainable Loss (0.5 kg/week)', // -550
  LoseWeightAccelerated = 'Accelerated Loss (Max Deficit)', // -1000 (With Safety Floor)
  MuscleDefinition = 'Muscle Definition (Recomp)',          // -300, High Protein
  Maintain = 'Maintain Weight',                             // 0
  GainMuscle = 'Gain Muscle (0.5kg/week)'                   // +500
}

export enum AppView {
  Login = 'Login',
  BiometricSetup = 'BiometricSetup',
  BiometricSuccess = 'BiometricSuccess',
  Onboarding = 'Onboarding',
  BiometricProfile = 'BiometricProfile',
  ActivityLevelSync = 'ActivityLevelSync',
  SportSelection = 'SportSelection',
  FinalCalibration = 'FinalCalibration',
  ProfileReady = 'ProfileReady',
  Home = 'Home',
  Coach = 'Coach',
  Progress = 'Progress',
  Profile = 'Profile',
  DeviceConfig = 'DeviceConfig',
  Settings = 'Settings',
  EditProfile = 'EditProfile',
  UnitPreferences = 'UnitPreferences',
  Notifications = 'Notifications',
  LanguageSelection = 'LanguageSelection',
  SystemInitialization = 'SystemInitialization',
  SmartInput = 'SmartInput'
}

export interface UserUnits {
  weight: 'kg' | 'lb';
  height: 'cm' | 'ft';
  liquids: 'L' | 'oz';
}

export interface SecurityPreferences {
  skipBiometricsOnTrusted: boolean;
  trustedNetworkName?: string;
}

export interface NotificationPreferences {
  push: boolean;
  email: boolean;
  mealReminders: boolean;
  hydrationAlerts: boolean;
  motivation: boolean;
  weeklySummary: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

export interface Macronutrients {
  protein: number; // grams
  fats: number;    // grams
  carbs: number;   // grams
}

export interface UserProfile {
  name: string;
  age: number;
  gender: Gender;
  weight: number; // Stored in kg
  height: number; // Stored in cm
  bodyFatPercentage?: number; // Optional GC%
  muscleMass?: number; // kg
  waterPercentage?: number; // %
  bmi?: number;
  email: string;
  language: string;
  activityLevel: ActivityLevel;
  disciplines: string[];
  customDiscipline?: string; // New: Stores the custom discipline text
  goal: Goal;
  bmr: number;
  tdee: number; // Represents NEAT TDEE (Base)
  dailyCalorieGoal: number; // Base Goal before Exercise
  macros: Macronutrients; // New Macronutrient Profile
  avatarId: string;
  targetWeight?: number;
  hydrationGoal?: number;
  currentStressLevel?: number; // New: 0-100 Normalized Stress Score (HRV derived)
  units: UserUnits;
  notifications: NotificationPreferences;
  security: SecurityPreferences;
  customAvatarUrl?: string;
}

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  timestamp: Date;
  macros?: Macronutrients;
  volumeMl?: number;
  isBeverage?: boolean;
}

export interface AnalyzedFoodEntry {
  foodName: string;
  calories: number;
  macros: Macronutrients;
  portion: string;
  weightGrams?: number;
  volumeMl?: number;
  confidence: 'high' | 'medium' | 'low';
}

export interface DailyStats {
  date: string;
  consumed: number;
  burned: number; // Simulated
  waterIntake: number; // ml
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
}
