import React, { useState, useEffect } from 'react';
import {
  ChevronRight,
  Zap,
  Activity,
  Target,
  Flame,
  Move,
  Terminal,
  TrendingDown,
  Scale,
  TrendingUp,
  Footprints,
  X,
  Info,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ActivityLevel, Goal, Gender } from '../types';
import { useMetabolicEngine } from '../hooks/useMetabolicEngine';

interface FinalCalibrationViewProps {
  userBiometrics?: {
    gender: Gender;
    age: number;
    height: number;
    weight: number;
  };
  weeklyExerciseCalories?: number;
  onComplete?: (data: { activityLevel: ActivityLevel, goal: Goal, dailySteps: number, tdee: number, targetCalories: number }) => void;
  onFinalize?: () => void;
  initialData?: any;
}

const LIFESTYLE_OPTIONS = [
  { 
    id: ActivityLevel.Sedentary, 
    label: 'SEDENTARY', 
    icon: Move, 
    multiplier: 1.2,
    avgSteps: 3000,
    desc: "Minimal physical activity. Primarily desk work, sitting most of the day, and little to no intentional exercise (< 5,000 steps)."
  },
  { 
    id: ActivityLevel.LightlyActive, 
    label: 'LIGHT', 
    icon: Target, 
    multiplier: 1.375,
    avgSteps: 6000,
    desc: "Basic daily movement. Includes light walking, household chores, or light exercise 1-2 times a week (5,000 - 7,500 steps)."
  },
  { 
    id: ActivityLevel.ModeratelyActive, 
    label: 'MODERATE', 
    icon: Activity, 
    multiplier: 1.55,
    avgSteps: 8500,
    desc: "Active lifestyle. Regular training 3-5 days a week or a job that requires being on your feet constantly (7,500 - 10,000 steps)."
  },
  { 
    id: ActivityLevel.Active, 
    label: 'ACTIVE', 
    icon: Flame, 
    multiplier: 1.725,
    avgSteps: 12000,
    desc: "High-performance lifestyle. Daily intense training or a physically demanding job like construction or athletics (> 10,000 steps)."
  },
];

const GOAL_OPTIONS = [
  { 
    id: Goal.LoseWeightSustainable, 
    label: 'LOSE_WEIGHT', 
    desc: 'Focus on caloric deficit.', 
    adjustment: -500,
    color: 'neonRed',
    icon: TrendingDown 
  },
  { 
    id: Goal.Maintain, 
    label: 'MAINTAIN_WEIGHT', 
    desc: 'Focus on metabolic balance.', 
    adjustment: 0,
    color: 'surgicalBlue',
    icon: Scale 
  },
  { 
    id: Goal.GainMuscle, 
    label: 'BUILD_MUSCLE', 
    desc: 'Focus on protein synthesis.', 
    adjustment: 300,
    color: 'neonGreen',
    icon: TrendingUp 
  },
];

// Mirrors the step ranges already described per tier above, so typing STEPS/the time helper
// drives the same NEAT multiplier as picking a lifestyle card — no separate calorie term,
// which would double-count activity already captured by the multiplier.
const getActivityForSteps = (steps: number): ActivityLevel => {
  if (steps < 5000) return ActivityLevel.Sedentary;
  if (steps < 7500) return ActivityLevel.LightlyActive;
  if (steps < 10000) return ActivityLevel.ModeratelyActive;
  return ActivityLevel.Active;
};

const STEPS_PER_MINUTE = 100;

const QUICK_HOURS = [1, 2, 3, 4, 5];

const minutesToHM = (totalMinutes: number) => ({
  hours: Math.floor(totalMinutes / 60),
  minutes: totalMinutes % 60,
});

export const FinalCalibrationView: React.FC<FinalCalibrationViewProps> = ({
  userBiometrics, 
  weeklyExerciseCalories,
  onComplete 
}) => {
  const [selectedActivity, setSelectedActivity] = useState<ActivityLevel>(ActivityLevel.ModeratelyActive);
  const [selectedGoal, setSelectedGoal] = useState<Goal>(Goal.Maintain);
  const [dailySteps, setDailySteps] = useState<string>('5000');
  const [displayCalories, setDisplayCalories] = useState(0);
  const [showStepsHelper, setShowStepsHelper] = useState(false);
  // Time-based helper, split so users think in hours/minutes instead of raw minutes.
  // Initialized from the default 5000 steps so the calculator agrees with STEPS the moment it opens.
  const initialHM = minutesToHM(Math.round(5000 / STEPS_PER_MINUTE));
  const [helperHours, setHelperHours] = useState<string>(initialHM.hours.toString());
  const [helperMinutes, setHelperMinutes] = useState<string>(initialHM.minutes.toString());
  const [activeModal, setActiveModal] = useState<ActivityLevel | null>(null);
  const [stepAlert, setStepAlert] = useState<string | null>(null);
  const [showStepsInfo, setShowStepsInfo] = useState(false);

  const handleActivityClick = (id: ActivityLevel) => {
    setActiveModal(id);
  };

  const confirmActivity = (id: ActivityLevel) => {
    const option = LIFESTYLE_OPTIONS.find(o => o.id === id);
    if (option) {
      // handleStepsChange derives the matching activity tier from avgSteps, keeping a single
      // source of truth — picking a lifestyle card is a ready-to-use default, no math required.
      handleStepsChange(option.avgSteps.toString());
    } else {
      setSelectedActivity(id);
    }
    setActiveModal(null);
  };

  const handleStepsChange = (val: string) => {
    setDailySteps(val);
    const steps = parseInt(val);
    setStepAlert(steps > 50000 ? "Extreme Load Detected. Please verify data." : null);
    // Keep the time-based helper in sync so STEPS, the lifestyle cards, and HOURS/MINUTES always agree.
    if (!isNaN(steps)) {
      const { hours, minutes } = minutesToHM(Math.round(steps / STEPS_PER_MINUTE));
      setHelperHours(hours.toString());
      setHelperMinutes(minutes.toString());
    } else {
      setHelperHours('');
      setHelperMinutes('');
    }
    if (!isNaN(steps) && steps >= 0) {
      setSelectedActivity(getActivityForSteps(steps));
    }
  };

  // Single source of truth for the HOURS/MINUTES fields and the quick-select chips: always
  // recomputes total minutes -> steps from scratch, so the STEPS readout updates in real time
  // no matter which of the two fields (or which shortcut button) changed.
  const applyWalkingTime = (hoursStr: string, minutesStr: string) => {
    setHelperHours(hoursStr);
    setHelperMinutes(minutesStr);
    const hours = parseInt(hoursStr) || 0;
    const minutes = parseInt(minutesStr) || 0;
    const totalMinutes = hours * 60 + minutes;
    const steps = totalMinutes * STEPS_PER_MINUTE;
    setDailySteps(steps.toString());
    setStepAlert(steps > 50000 ? "Extreme Load Detected. Please verify data." : null);
    setSelectedActivity(getActivityForSteps(steps));
  };

  const handleHelperHoursChange = (val: string) => applyWalkingTime(val, helperMinutes);
  const handleHelperMinutesChange = (val: string) => applyWalkingTime(helperHours, val);

  const goalAdjustment = GOAL_OPTIONS.find(o => o.id === selectedGoal)?.adjustment ?? 0;

  // Pure, memoized calculation (see hooks/useMetabolicEngine.ts) — recomputes whenever
  // activity, steps-derived activity, or goal change, so TARGET_CALORIES stays reactive.
  const metabolicStats = useMetabolicEngine({
    weight: userBiometrics?.weight ?? 0,
    height: userBiometrics?.height ?? 0,
    age: userBiometrics?.age ?? 0,
    gender: userBiometrics?.gender ?? Gender.Male,
    activityLevel: selectedActivity,
    weeklyExerciseCalories: weeklyExerciseCalories ?? 0,
    goalAdjustment,
  });

  // Brief "recalculating" pulse whenever the target changes, on top of the counting animation below.
  const [isRecalculating, setIsRecalculating] = useState(false);
  useEffect(() => {
    setIsRecalculating(true);
    const timeout = setTimeout(() => setIsRecalculating(false), 400);
    return () => clearTimeout(timeout);
  }, [metabolicStats.target]);

  // Counting effect
  useEffect(() => {
    const target = metabolicStats.target;
    if (displayCalories === target) return;

    const diff = target - displayCalories;
    const step = Math.ceil(Math.abs(diff) / 15) || 1;
    const timeout = setTimeout(() => {
      if (diff > 0) {
        setDisplayCalories(prev => Math.min(prev + step, target));
      } else {
        setDisplayCalories(prev => Math.max(prev - step, target));
      }
    }, 15);

    return () => clearTimeout(timeout);
  }, [metabolicStats.target, displayCalories]);

  const isValid = parseInt(dailySteps) >= 0;

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center p-4 z-50 animate-fade-in overflow-y-auto overflow-x-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-5 pointer-events-none"
           style={{backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '32px 32px'}}>
      </div>

      {/* min-h-full (not h-full): lets this column grow past one screen on short viewports —
          e.g. the on-screen keyboard opening for the steps input — instead of the fixed/hidden-
          overflow parent silently clipping the goal picker or the FINALIZE button below it. */}
      <div className="max-w-md w-full min-h-full flex flex-col relative z-10 pt-2 pb-2">
        
        {/* HEADER */}
        <header className="flex flex-col mb-4 shrink-0">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-neonGreen animate-pulse" />
            <h2 className="text-[10px] font-futuristic text-white tracking-[0.3em] uppercase">FINAL_CALIBRATION</h2>
          </div>
          <div className="h-[1px] w-full bg-gradient-to-r from-neonGreen/40 via-transparent to-transparent mt-1" />
        </header>

        {/* 1. DAILY LIFESTYLE (COMPACT) */}
        <section className="mb-4 shrink-0">
          <label className="text-[9px] font-mono text-white/40 uppercase tracking-[0.2em] ml-1 mb-3 block flex items-center gap-2">
            <span className="text-neonGreen font-bold">{'>'}</span> SELECT_DAILY_LIFESTYLE
          </label>
          
          {/* Stacked on phones (grid gets full width, steps input below); side-by-side from
              sm: up. A hard 4-across grid on a narrow phone squeezes each button under ~50px,
              which clips the SEDENTARY/MODERATE labels — 2 columns keeps every button wide
              enough for its label at any real phone width. */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-start">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
              {LIFESTYLE_OPTIONS.map((opt) => {
                const isSelected = selectedActivity === opt.id;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleActivityClick(opt.id)}
                    className={`flex flex-col items-center justify-center gap-2 p-2 min-h-[64px] rounded-xl border transition-all duration-300 relative ${
                      isSelected
                        ? 'bg-[#00FF9D]/10 border-[#00FF9D] text-[#00FF9D] shadow-neon-green-vibrant'
                        : 'bg-white/5 border-white/10 text-white/30 hover:border-white/20'
                    }`}
                  >
                    <Icon size={18} className={isSelected ? 'animate-pulse' : ''} />
                    <span className="text-[7px] font-mono font-bold tracking-tighter text-center">{opt.label}</span>
                    <div className="absolute top-1 right-1 opacity-40">
                      <Info size={8} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* DAILY STEPS INPUT */}
            <div className="w-full sm:w-24 space-y-1.5">
              <div className="relative">
                <label className="text-[7px] font-mono text-white/30 uppercase tracking-widest flex items-center gap-1 ml-1">
                  <Footprints size={8} /> STEPS
                  <button
                    type="button"
                    onClick={() => setShowStepsInfo(prev => !prev)}
                    onMouseEnter={() => setShowStepsInfo(true)}
                    onMouseLeave={() => setShowStepsInfo(false)}
                    className="text-neonGreen/50 hover:text-neonGreen transition-colors normal-case"
                  >
                    (?)
                  </button>
                </label>
                <AnimatePresence>
                  {showStepsInfo && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="absolute z-30 top-full mt-1 -left-2 w-40 bg-black border border-neonGreen/40 rounded-lg p-2 shadow-neon-green-vibrant"
                    >
                      <p className="text-[7px] font-mono text-white/70 leading-relaxed normal-case">
                        No te preocupes si no sabes tu número exacto. Puedes usar nuestra herramienta de conversión basada en tiempo o dejar el valor sugerido según tu nivel de actividad.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="relative">
                <input
                  type="number"
                  value={dailySteps}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleStepsChange(e.target.value)}
                  className={`w-full bg-black/40 border rounded-lg py-2 px-2 font-mono text-xs focus:outline-none transition-all text-center ${
                    stepAlert ? 'border-neonRed text-neonRed' : 'border-white/10 text-neonGreen focus:border-neonGreen/50'
                  }`}
                />
                <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-[1px] ${stepAlert ? 'bg-neonRed' : 'bg-neonGreen/30'}`} />
              </div>
              <button 
                onClick={() => setShowStepsHelper(!showStepsHelper)}
                className="text-[6px] font-mono text-neonGreen/60 hover:text-neonGreen transition-colors uppercase tracking-tighter w-full text-center flex items-center justify-center gap-1"
              >
                <span className="text-[8px]">[ ? ]</span> CALCULATE BY TIME
              </button>
            </div>
          </div>

          {/* STEP ALERT */}
          <AnimatePresence>
            {stepAlert && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-2 bg-neonRed/10 border border-neonRed/20 rounded-lg p-2 flex items-center gap-2"
              >
                <AlertTriangle size={12} className="text-neonRed" />
                <span className="text-[8px] font-mono text-neonRed uppercase tracking-tighter">{stepAlert}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* STEPS HELPER CALCULATOR */}
          <AnimatePresence>
            {showStepsHelper && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 bg-white/5 border border-white/10 rounded-lg p-3 overflow-hidden"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[7px] font-mono text-white/40 uppercase tracking-widest">CONVERSION_HELPER</span>
                  <span className="text-[7px] font-mono text-neonGreen">1 MIN ≈ {STEPS_PER_MINUTE} STEPS</span>
                </div>

                {/* Quick-select: one tap sets a common walking duration, no typing required. */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {QUICK_HOURS.map((h) => {
                    const isActive = helperHours === h.toString() && (parseInt(helperMinutes) || 0) === 0;
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => applyWalkingTime(h.toString(), '0')}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-mono text-[8px] uppercase tracking-wider transition-all ${
                          isActive
                            ? 'bg-neonGreen/20 border-neonGreen text-neonGreen'
                            : 'bg-black/40 border-white/10 text-white/50 hover:border-white/30'
                        }`}
                      >
                        <Clock size={9} /> {h}H
                      </button>
                    );
                  })}
                </div>

                {/* Hours / minutes, always 2 columns — two short numeric fields never need to
                    reflow, so this stays safe at any real device width without a breakpoint. */}
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div>
                    <label className="text-[6px] font-mono text-white/30 uppercase tracking-widest ml-1 mb-0.5 block">HOURS</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={helperHours}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleHelperHoursChange(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 font-mono text-[10px] text-white text-center focus:border-neonGreen/50 focus:outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[6px] font-mono text-white/30 uppercase tracking-widest ml-1 mb-0.5 block">MINUTES</label>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      placeholder="0"
                      value={helperMinutes}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleHelperMinutesChange(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 font-mono text-[10px] text-white text-center focus:border-neonGreen/50 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Live result — recomputed on every keystroke/tap above. */}
                <div className="bg-neonGreen/10 border border-neonGreen/20 rounded-lg py-2 px-3 font-mono text-[10px] text-neonGreen text-center">
                  {'≈ '}{dailySteps || '0'} STEPS
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* LIFESTYLE MODAL */}
        <AnimatePresence>
          {activeModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveModal(null)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-xs bg-black border border-[#00FF9D] rounded-2xl p-6 shadow-neon-green-vibrant overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00FF9D] to-transparent opacity-50" />
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-[#00FF9D]/10 border border-[#00FF9D]/20">
                      {React.createElement(LIFESTYLE_OPTIONS.find(o => o.id === activeModal)?.icon || Move, { size: 16, className: "text-[#00FF9D]" })}
                    </div>
                    <h3 className="text-xs font-mono font-black text-white tracking-widest uppercase">
                      {LIFESTYLE_OPTIONS.find(o => o.id === activeModal)?.label}
                    </h3>
                  </div>
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="p-1 hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X size={16} className="text-white/40" />
                  </button>
                </div>

                <p className="text-[10px] font-mono text-white/70 leading-relaxed mb-6">
                  {LIFESTYLE_OPTIONS.find(o => o.id === activeModal)?.desc}
                </p>

                <div className="flex flex-col gap-2">
                  <button 
                    onClick={() => confirmActivity(activeModal)}
                    className="w-full py-3 bg-[#00FF9D] text-black rounded-xl font-mono font-bold text-[10px] uppercase tracking-widest hover:brightness-110 transition-all shadow-neon-green"
                  >
                    USE THIS PROFILE
                  </button>
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="w-full py-2 text-white/40 font-mono text-[8px] uppercase tracking-widest hover:text-white transition-colors"
                  >
                    [ CLOSE ]
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* 2. PRIMARY GOAL (THE CORE) */}
        <section className="flex-1 flex flex-col min-h-0 mb-4">
          <label className="text-[9px] font-mono text-white/40 uppercase tracking-[0.2em] ml-1 mb-3 block flex items-center gap-2">
            <span className="text-neonGreen font-bold">{'>'}</span> SET_PRIMARY_GOAL
          </label>
          
          <div className="flex flex-col gap-2 flex-1 justify-center">
            {GOAL_OPTIONS.map((opt) => {
              const isSelected = selectedGoal === opt.id;
              const Icon = opt.icon;
              const glowClass = opt.color === 'neonRed' ? 'shadow-neon-red' : opt.color === 'neonGreen' ? 'shadow-neon-green' : 'shadow-neon-blue';
              const borderClass = opt.color === 'neonRed' ? 'border-neonRed' : opt.color === 'neonGreen' ? 'border-neonGreen' : 'border-surgicalBlue';
              const textClass = opt.color === 'neonRed' ? 'text-neonRed' : opt.color === 'neonGreen' ? 'text-neonGreen' : 'text-surgicalBlue';

              return (
                <button
                  key={opt.id}
                  onClick={() => setSelectedGoal(opt.id)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl border transition-all duration-500 relative overflow-hidden group ${
                    isSelected 
                      ? `${borderClass} bg-white/5 ${glowClass}` 
                      : 'bg-black/40 border-white/5 text-white/20 hover:border-white/10'
                  }`}
                >
                  {isSelected && (
                    <div className={`absolute inset-0 opacity-5 bg-current ${textClass}`} />
                  )}
                  <div className={`p-2 rounded-lg border ${isSelected ? borderClass : 'border-white/5'} transition-colors`}>
                    <Icon size={18} className={isSelected ? 'animate-pulse' : ''} />
                  </div>
                  <div className="flex flex-col text-left min-w-0">
                    <span className={`text-[10px] font-mono font-black tracking-widest uppercase truncate ${isSelected ? 'text-white' : 'text-white/40'}`}>
                      {opt.label}
                    </span>
                    <span className={`text-[8px] font-mono lowercase tracking-tight truncate ${isSelected ? 'text-white/60' : 'text-white/10'}`}>
                      {opt.desc}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="ml-auto">
                      <Zap size={12} className={textClass} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. IA METABOLIC SUMMARY */}
        <div className="bg-black/60 border border-white/5 p-3 rounded-xl mb-4 shrink-0 relative group">
          <div className="absolute -top-2 left-4 bg-black px-2 py-0.5 border border-white/10 rounded font-mono text-[6px] text-white/40 uppercase tracking-[0.2em]">
            METABOLIC_ENGINE_v4.2
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Terminal size={10} className="text-neonGreen" />
              <span className={`text-[8px] font-mono text-neonGreen/80 uppercase tracking-tighter animate-pulse transition-all duration-300 ${isRecalculating ? 'brightness-150 drop-shadow-[0_0_6px_rgba(0,255,157,0.8)]' : ''}`}>
                [CALCULATING_TDEE...]: TARGET_CALORIES: [{displayCalories}] KCAL/DAY
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-2">
              <div className="flex flex-col">
                <span className="text-[6px] font-mono text-white/20 uppercase">BASE_METABOLISM</span>
                <span className="text-[10px] font-mono text-white/60">{metabolicStats.bmr} KCAL</span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[6px] font-mono text-white/20 uppercase">EXERCISE_LOAD</span>
                <span className="text-[10px] font-mono text-white/60">+{Math.round(weeklyExerciseCalories / 7)} KCAL</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. ACTION BUTTON */}
        <div className="shrink-0">
          <button 
            onClick={() => {
              onComplete?.({ 
                activityLevel: selectedActivity, 
                goal: selectedGoal, 
                dailySteps: parseInt(dailySteps),
                tdee: metabolicStats.tdee,
                targetCalories: metabolicStats.target
              });
            }}
            disabled={!isValid}
            className={`w-full py-4 rounded-xl font-mono font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 ${
              isValid 
                ? 'bg-neonGreen text-black shadow-neon-green hover:brightness-110 active:scale-[0.98]' 
                : 'bg-white/5 text-white/10 grayscale cursor-not-allowed'
            }`}
          >
            FINALIZE_BIO_PROFILE
            <ChevronRight size={18} strokeWidth={3} />
          </button>
          
          <div className="mt-2 flex items-center justify-center gap-2 font-mono text-[7px] text-white/20 uppercase tracking-widest">
            <Terminal size={10} />
            <span>SYSTEM_READY: WAITING_FOR_FINAL_SYNC</span>
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .shadow-neon-green-vibrant {
          box-shadow: 0 0 20px rgba(0, 255, 157, 0.4), 0 0 40px rgba(0, 255, 157, 0.1);
        }
        .shadow-neon-green {
          box-shadow: 0 0 25px rgba(0, 255, 153, 0.4);
        }
        .shadow-neon-red {
          box-shadow: 0 0 25px rgba(255, 49, 49, 0.4);
        }
        .shadow-neon-blue {
          box-shadow: 0 0 25px rgba(0, 229, 255, 0.4);
        }
        input::-webkit-outer-spin-button,
        input::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type=number] {
          -moz-appearance: textfield;
        }
      `}} />
    </div>
  );
};
