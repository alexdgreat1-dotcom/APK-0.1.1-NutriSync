import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronRight, Info, Activity } from 'lucide-react';
import { Gender, Goal, ActivityLevel } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface BiometricScannerViewProps {
  onComplete: (data: { 
    gender: Gender, 
    age: number, 
    height: number, 
    weight: number, 
    bodyFat?: number,
    goal: Goal,
    intensity?: number,
  activityLevel: ActivityLevel
  }) => void;
}

export const BiometricScannerView: React.FC<BiometricScannerViewProps> = ({ onComplete }) => {
  const { language, t } = useLanguage();
  const [gender, setGender] = useState<Gender>(Gender.Male);
  const [age, setAge] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [bodyFat, setBodyFat] = useState<string>('');
  
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');
  
  const [sysMsg, setSysMsg] = useState<string | null>(null);
  const [showAdvice, setShowAdvice] = useState(false);

  // Language change feedback
  useEffect(() => {
    const msg = `[SYS_MSG]: LOADING_LANGUAGE_PACK_${language.toUpperCase()}... SUCCESS`;
    const timer1 = setTimeout(() => setSysMsg(msg), 0);
    const timer2 = setTimeout(() => setSysMsg(null), 3000);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [language]);

  // Numeric values for calculations
  const numAge = parseInt(age) || 0;
  const numHeight = parseFloat(height) || 0;
  const numWeight = parseFloat(weight) || 0;

  // BMI Calculation (Always Metric)
  const bmi = useMemo(() => {
    if (numHeight === 0 || numWeight === 0) return "0.0";
    
    let h = numHeight;
    let w = numWeight;

    // Convert to metric if needed for BMI calculation
    if (heightUnit === 'ft') h = numHeight * 30.48;
    if (weightUnit === 'lb') w = numWeight / 2.20462;

    const heightInMeters = h / 100;
    return (w / (heightInMeters * heightInMeters)).toFixed(1);
  }, [numHeight, numWeight, heightUnit, weightUnit]);

  const isFormValid = numAge > 0 && numHeight > 0 && numWeight > 0;

  // BMR Calculation (Mifflin-St Jeor)
  const bmr = useMemo(() => {
    if (!isFormValid) return 0;
    
    let h = numHeight;
    let w = numWeight;
    if (heightUnit === 'ft') h = numHeight * 30.48;
    if (weightUnit === 'lb') w = numWeight / 2.20462;

    const s = gender === Gender.Male ? 5 : -161;
    return Math.round((10 * w) + (6.25 * h) - (5 * numAge) + s);
  }, [numAge, numHeight, numWeight, heightUnit, weightUnit, gender, isFormValid]);

  // IA Status Terminal Logic
  const iaStatus = useMemo(() => {
    if (!isFormValid) return "SYSTEM: WAITING_FOR_BIOMETRIC_DATA...";
    const bmiNum = parseFloat(bmi);
    
    if (gender === Gender.Male) {
      if (bmiNum > 25) return "SYSTEM: ANDROID MALE PATTERN DETECTED. FOCUS: VISCERAL FAT REDUCTION.";
      return "SYSTEM: OPTIMIZED MALE PROFILE. FOCUS: LEAN TISSUE MAINTENANCE.";
    } else {
      if (bmiNum > 25) return "SYSTEM: GYNOID FEMALE PATTERN DETECTED. FOCUS: METABOLIC ACCELERATION.";
      return "SYSTEM: GYNOID FEMALE PROFILE. FOCUS: METABOLIC FLEXIBILITY.";
    }
  }, [bmi, gender, isFormValid]);

  const handleComplete = () => {
    if (!isFormValid) return;
    
    // Convert to metric for the parent component
    let finalHeight = numHeight;
    if (heightUnit === 'ft') finalHeight = numHeight * 30.48;

    let finalWeight = numWeight;
    if (weightUnit === 'lb') finalWeight = numWeight / 2.20462;

    onComplete({
      gender,
      age: numAge,
      height: finalHeight,
      weight: finalWeight,
      bodyFat: bodyFat ? parseFloat(bodyFat) : undefined,
      goal: Goal.Maintain, // Default
      activityLevel: ActivityLevel.Sedentary // Default
    });
  };

  return (
    <>
      <div className="fixed inset-0 bg-black flex flex-col items-center p-4 z-50 animate-fade-in overflow-hidden">
        {/* Background Grid */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '24px 24px'}}>
        </div>

        {/* Scanning Line Animation */}
        <div className="absolute left-0 right-0 h-[2px] bg-neonGreen/40 shadow-[0_0_15px_#00FF99] z-20 pointer-events-none animate-scan-line" />

        <div className="max-w-md w-full h-full flex flex-col relative z-10 pt-4 pb-2">
          
          {/* HEADER & STATUS (MICRO-LAYOUT) */}
          <header className="flex items-center justify-between w-full mb-3 shrink-0 border-b border-white/10 pb-2">
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <Activity size={12} className="text-neonGreen animate-pulse" />
                <h2 className="text-[10px] font-futuristic text-white tracking-[0.2em] uppercase">BIOMETRIC_SCANNER</h2>
              </div>
              <span className="text-[7px] font-mono text-white/30 uppercase tracking-widest">TERMINAL_V4.0_STABLE</span>
            </div>
            
            <div className={`flex items-center gap-2 px-2 py-1 bg-white/5 border border-white/10 rounded font-mono transition-all duration-500 ${isFormValid ? 'border-neonGreen/50 shadow-neon-green-sm' : ''}`}>
              <span className="text-[7px] text-white/40 uppercase tracking-tighter">BMI_STATUS</span>
              <div className="flex items-baseline gap-1">
                <span className={`text-xs font-bold animate-pulse ${isFormValid ? 'text-neonGreen' : 'text-white/20'}`}>
                  [{bmi}_INDEX]
                </span>
              </div>
            </div>
          </header>

          {/* GENDER SELECTION (ROW PRIORITY) */}
          <div className="space-y-1.5 mb-3 shrink-0">
            <label className="text-[8px] font-mono text-white/40 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
              <span className="text-neonGreen font-bold">{'>'}</span> SELECT_BIOLOGICAL_GENDER
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setGender(Gender.Male)}
                className={`flex-1 py-2.5 rounded-full font-mono text-[10px] uppercase tracking-widest transition-all duration-300 border flex items-center justify-center gap-2 ${
                  gender === Gender.Male 
                    ? 'bg-neonBlue/20 border-neonBlue text-neonBlue shadow-neon-blue' 
                    : 'bg-black/40 border-white/10 text-white/30'
                }`}
              >
                <span className="text-sm">♂</span> MEN
              </button>
              <button
                onClick={() => setGender(Gender.Female)}
                className={`flex-1 py-2.5 rounded-full font-mono text-[10px] uppercase tracking-widest transition-all duration-300 border flex items-center justify-center gap-2 ${
                  gender === Gender.Female 
                    ? 'bg-neonPink/20 border-neonPink text-neonPink shadow-neon-pink' 
                    : 'bg-black/40 border-white/10 text-white/30'
                }`}
              >
                <span className="text-sm">♀</span> WOMAN
              </button>
            </div>
          </div>

          {/* DATA GRID 2x2 (TOUCH & TYPE) */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-3 mb-3 flex-1 overflow-y-auto no-scrollbar">
            {/* COL 1: AGE */}
            <div className="space-y-1">
              <label className="text-[8px] font-mono text-white/40 uppercase tracking-widest ml-1">AGE (YRS)</label>
              <div className="relative group">
                <input 
                  type="number"
                  inputMode="numeric"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="0"
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-neonGreen font-mono text-base focus:outline-none focus:border-neonGreen focus:shadow-neon-green-sm transition-all"
                />
              </div>
            </div>

            {/* COL 2: WEIGHT */}
            <div className="space-y-1">
              <label className="text-[8px] font-mono text-white/40 uppercase tracking-widest ml-1">WEIGHT ({weightUnit.toUpperCase()})</label>
              <div className="relative flex items-center">
                <input 
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="0.0"
                  className="w-full bg-black/40 border border-white/10 rounded-lg pl-3 pr-10 py-2 text-neonGreen font-mono text-base focus:outline-none focus:border-neonGreen focus:shadow-neon-green-sm transition-all"
                />
                <button 
                  onClick={() => setWeightUnit(weightUnit === 'kg' ? 'lb' : 'kg')}
                  className="absolute right-1 top-1 bottom-1 px-1.5 bg-white/5 border border-white/10 rounded text-[7px] font-mono text-white/40 hover:text-neonGreen transition-colors uppercase"
                >
                  {weightUnit}
                </button>
              </div>
            </div>

            {/* COL 1: HEIGHT */}
            <div className="space-y-1">
              <label className="text-[8px] font-mono text-white/40 uppercase tracking-widest ml-1">HEIGHT ({heightUnit.toUpperCase()})</label>
              <div className="relative flex items-center">
                <input 
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="0.0"
                  className="w-full bg-black/40 border border-white/10 rounded-lg pl-3 pr-10 py-2 text-neonGreen font-mono text-base focus:outline-none focus:border-neonGreen focus:shadow-neon-green-sm transition-all"
                />
                <button 
                  onClick={() => setHeightUnit(heightUnit === 'cm' ? 'ft' : 'cm')}
                  className="absolute right-1 top-1 bottom-1 px-1.5 bg-white/5 border border-white/10 rounded text-[7px] font-mono text-white/40 hover:text-neonGreen transition-colors uppercase"
                >
                  {heightUnit}
                </button>
              </div>
            </div>

            {/* COL 2: %_BODY_FAT */}
            <div className="space-y-1">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[8px] font-mono text-white/40 uppercase tracking-widest flex items-center gap-1">
                  %_BODY_FAT
                  <button 
                    onClick={() => setShowAdvice(!showAdvice)}
                    className="p-0.5 text-white/30 hover:text-neonGreen transition-colors"
                  >
                    <Info size={10} />
                  </button>
                </label>
              </div>
              <div className="relative group">
                <input 
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={bodyFat}
                  onChange={(e) => setBodyFat(e.target.value)}
                  placeholder="OPTIONAL"
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-neonGreen font-mono text-base focus:outline-none focus:border-neonGreen focus:shadow-neon-green-sm transition-all"
                />
              </div>
            </div>
          </div>

          {/* TOOLTIP FOR BODY FAT */}
          {showAdvice && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 p-4 bg-black/95 border border-neonGreen/40 rounded-xl z-50 animate-fade-in shadow-2xl">
              <div className="flex items-start gap-3">
                <Info size={16} className="text-neonGreen shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-[10px] font-mono text-white leading-relaxed uppercase">
                    Body fat percentage is used to calculate lean mass. If unknown, leave blank.
                  </p>
                  <button 
                    onClick={() => setShowAdvice(false)} 
                    className="text-[8px] font-mono text-neonGreen uppercase tracking-widest border border-neonGreen/20 px-2 py-1 rounded hover:bg-neonGreen/10 transition-colors"
                  >
                    DISMISS_HELP
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* INTELLIGENCE BAR (REAL-TIME BMR/BMI) */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-3 mb-3 shrink-0">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest">LIVE_METABOLIC_PROJECTION</span>
              <span className="text-[10px] font-mono font-bold text-neonGreen tracking-tighter">
                {'>'} BMR: [{bmr}] KCAL/DAY
              </span>
            </div>
            
            {/* BMI BAR */}
            <div className="space-y-1.5">
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden flex relative">
                <div className="h-full bg-blue-500/40" style={{ width: '18.5%' }}></div>
                <div className="h-full bg-green-500/40" style={{ width: '6.5%' }}></div>
                <div className="h-full bg-yellow-500/40" style={{ width: '5%' }}></div>
                <div className="h-full bg-red-500/40" style={{ width: '70%' }}></div>
                
                {/* Neon Cursor */}
                <div 
                  className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_8px_white] z-10 transition-all duration-700 ease-out"
                  style={{ left: `${Math.min(100, (parseFloat(bmi) / 40) * 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[6px] font-mono text-white/20 uppercase tracking-tighter">
                <span>UNDERWEIGHT</span>
                <span>OPTIMAL</span>
                <span>OVERWEIGHT</span>
                <span>OBESE_RANGE</span>
              </div>
            </div>
          </div>

          {/* IA STATUS TERMINAL (COMPACT) */}
          <div className="bg-black/60 border border-neonGreen/20 rounded-lg p-2 font-mono text-[7px] leading-tight text-neonGreen/80 flex gap-2 items-start mb-3 shrink-0">
            <div className="w-1 h-1 bg-neonGreen rounded-full mt-1 animate-pulse shrink-0"></div>
            <p className="uppercase tracking-tighter">{iaStatus}</p>
          </div>

          {/* ACTION - STICKY FOOTER */}
          <div className="mt-auto pt-2 shrink-0 border-t border-white/5">
            <button 
              onClick={handleComplete}
              disabled={!isFormValid}
              className={`w-full py-3.5 rounded-xl font-mono font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 ${
                isFormValid 
                  ? 'bg-neonGreen text-black shadow-neon-green hover:brightness-110 active:scale-[0.98]' 
                  : 'bg-white/5 text-white/10 grayscale cursor-not-allowed'
              }`}
            >
              INITIALIZE_METABOLISM
              <ChevronRight size={16} strokeWidth={3} />
            </button>
          </div>

        </div>

        <style dangerouslySetInnerHTML={{ __html: `
          .no-scrollbar::-webkit-scrollbar {
            display: none;
          }
          @keyframes scan-line {
            0% { top: 0; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
          }
          .animate-scan-line {
            animation: scan-line 4s linear infinite;
          }
          .shadow-neon-green {
            box-shadow: 0 0 20px rgba(0, 255, 153, 0.6), 0 0 40px rgba(0, 255, 153, 0.3);
          }
          .shadow-neon-green-sm {
            box-shadow: 0 0 10px rgba(0, 255, 153, 0.2);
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
    </>
  );
};
