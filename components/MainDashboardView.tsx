
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Droplets, 
  Flame, 
  Zap, 
  Target, 
  Plus, 
  Camera, 
  Mic, 
  ChevronRight,
  Activity,
  Wind
} from 'lucide-react';
import { UserProfile, AppView, FoodEntry } from '../types';
import { CircularProgress } from './CircularProgress';
import { HydrationHistoryModal } from './HydrationHistoryModal';
import { addFoodEntry, aggregateEntries, deleteFoodEntry, fetchEntriesForDate, updateFoodEntry } from '../services/foodEntriesService';

interface MainDashboardViewProps {
  userProfile: UserProfile;
  userId: string | null;
  onNavigate: (view: AppView) => void;
}

export const MainDashboardView: React.FC<MainDashboardViewProps> = ({ userProfile, userId, onNavigate }) => {
  const [todayEntries, setTodayEntries] = useState<FoodEntry[]>([]);
  const [showHydrationHistory, setShowHydrationHistory] = useState(false);

  useEffect(() => {
    if (!userId) return;
    fetchEntriesForDate(userId, new Date()).then(setTodayEntries);
  }, [userId]);

  const hydrationEntries = todayEntries.filter(e => e.isBeverage);
  const totals = aggregateEntries(todayEntries);
  const waterIntake = totals.waterMl;
  const waterGoal = userProfile.hydrationGoal || 3000;
  const waterPercentage = Math.min((waterIntake / waterGoal) * 100, 100);

  const addHydration = async (volumeMl: number) => {
    if (!userId) return;
    const created = await addFoodEntry(userId, {
      name: 'Water',
      calories: 0,
      macros: { protein: 0, carbs: 0, fats: 0 },
      volumeMl,
      isBeverage: true,
      source: 'manual',
    });
    if (created) setTodayEntries(prev => [created, ...prev]);
  };

  const deleteHydrationEntry = async (id: string) => {
    setTodayEntries(prev => prev.filter(e => e.id !== id));
    await deleteFoodEntry(id);
  };

  const updateHydrationEntry = async (id: string, volumeMl: number) => {
    setTodayEntries(prev => prev.map(e => (e.id === id ? { ...e, volumeMl } : e)));
    await updateFoodEntry(id, { volumeMl });
  };

  const consumedMacros = {
    protein: totals.protein,
    carbs: totals.carbs,
    fats: totals.fats,
  };

  const macroGoals = userProfile.macros;

  const calculateMacroPercent = (current: number, target: number) => Math.min((current / target) * 100, 100);

  return (
    <div className="bg-cyber-engineered min-h-screen p-6 pb-28 relative overflow-x-hidden">
      {/* HUD Header */}
      <header className="flex justify-between items-start mb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-neonGreen rounded-full animate-pulse shadow-neon-green"></div>
            <span className="text-[10px] font-mono text-neonGreen tracking-[0.2em] uppercase">System_Active</span>
          </div>
          <h1 className="text-2xl font-futuristic text-white tracking-widest uppercase">
            {userProfile.name.split(' ')[0]}<span className="text-neonGreen/50">_HUB</span>
          </h1>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-mono text-white/30 tracking-tighter uppercase">Metabolic_Load</div>
          <div className="text-xl font-futuristic text-neonGreen">OPTIMAL</div>
        </div>
      </header>

      <main className="space-y-6">
        {/* Main Macro Console */}
        <section className="glass-panel-cyan p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-20">
            <Activity size={40} className="text-neonGreen" />
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Concentric Macro Rings */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 transform">
                {/* Background Rings */}
                <circle cx="96" cy="96" r="80" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <circle cx="96" cy="96" r="65" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <circle cx="96" cy="96" r="50" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                
                {/* Carbs Ring (Outer) */}
                <motion.circle 
                  cx="96" cy="96" r="80" 
                  fill="transparent" 
                  stroke="#00FF9D" 
                  strokeWidth="8" 
                  strokeDasharray={2 * Math.PI * 80}
                  initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - calculateMacroPercent(consumedMacros.carbs, macroGoals.carbs) / 100) }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  strokeLinecap="round"
                  className="drop-shadow-[0_0_8px_#00FF9D]"
                />
                
                {/* Protein Ring (Middle) */}
                <motion.circle 
                  cx="96" cy="96" r="65" 
                  fill="transparent" 
                  stroke="#00E5FF" 
                  strokeWidth="8" 
                  strokeDasharray={2 * Math.PI * 65}
                  initial={{ strokeDashoffset: 2 * Math.PI * 65 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 65 * (1 - calculateMacroPercent(consumedMacros.protein, macroGoals.protein) / 100) }}
                  transition={{ duration: 1.5, delay: 0.2, ease: "easeOut" }}
                  strokeLinecap="round"
                  className="drop-shadow-[0_0_8px_#00E5FF]"
                />
                
                {/* Fats Ring (Inner) */}
                <motion.circle 
                  cx="96" cy="96" r="50" 
                  fill="transparent" 
                  stroke="#FF0055" 
                  strokeWidth="8" 
                  strokeDasharray={2 * Math.PI * 50}
                  initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - calculateMacroPercent(consumedMacros.fats, macroGoals.fats) / 100) }}
                  transition={{ duration: 1.5, delay: 0.4, ease: "easeOut" }}
                  strokeLinecap="round"
                  className="drop-shadow-[0_0_8px_#FF0055]"
                />
              </svg>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-futuristic text-white">{Math.max(Math.round(userProfile.dailyCalorieGoal - totals.calories), 0)}</span>
                <span className="text-[8px] font-mono text-white/40 tracking-widest uppercase">Kcal_Left</span>
              </div>
            </div>

            {/* Macro Legend */}
            <div className="flex-1 grid grid-cols-1 gap-4 w-full">
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-neonGreen rounded-full shadow-neon-green"></div>
                  <span className="text-xs font-mono text-white/60 uppercase">Carbohydrates</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-futuristic text-white">{consumedMacros.carbs}</span>
                  <span className="text-[10px] font-mono text-white/30 ml-1">/ {macroGoals.carbs}g</span>
                </div>
              </div>
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_8px_#22D3EE]"></div>
                  <span className="text-xs font-mono text-white/60 uppercase">Protein</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-futuristic text-white">{consumedMacros.protein}</span>
                  <span className="text-[10px] font-mono text-white/30 ml-1">/ {macroGoals.protein}g</span>
                </div>
              </div>
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-neonRed rounded-full shadow-neon-red"></div>
                  <span className="text-xs font-mono text-white/60 uppercase">Lipids</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-futuristic text-white">{consumedMacros.fats}</span>
                  <span className="text-[10px] font-mono text-white/30 ml-1">/ {macroGoals.fats}g</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Hydration Widget */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel-cyan p-6 relative overflow-hidden h-48 flex flex-col justify-between">
            <div className="flex justify-between items-start z-10">
              <div>
                <h3 className="text-[10px] font-mono text-cyan-400 tracking-[0.2em] uppercase mb-1">Hydration_Level</h3>
                <button
                  onClick={() => setShowHydrationHistory(true)}
                  className="text-2xl font-futuristic text-white hover:text-cyan-300 transition-colors"
                >
                  {waterIntake} <span className="text-xs text-white/30">ML</span>
                </button>
              </div>
              <Droplets className="text-cyan-400 animate-pulse" size={20} />
            </div>

            {/* Fluid Filling Effect */}
            <div className="absolute bottom-0 left-0 w-full bg-cyan-900/20 overflow-hidden" style={{ height: '70%' }}>
              <motion.div 
                className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-cyan-600/40 to-cyan-400/20 border-t border-cyan-400/50 shadow-[0_-10px_20px_rgba(34,211,238,0.2)]"
                initial={{ height: '0%' }}
                animate={{ height: `${waterPercentage}%` }}
                transition={{ duration: 2, ease: "easeInOut" }}
              >
                {/* Wave Animation */}
                <div className="absolute top-0 left-0 w-[200%] h-4 -translate-y-full opacity-30">
                  <div className="absolute inset-0 animate-wave-slow bg-[url('https://www.transparenttextures.com/patterns/wave.png')] bg-repeat-x"></div>
                </div>
              </motion.div>
            </div>

            <div className="flex justify-between items-center z-10">
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Goal: {waterGoal}ml</span>
              <button
                onClick={() => addHydration(250)}
                className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400 hover:bg-cyan-500 hover:text-white transition-all active:scale-90"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>

          {/* Quick Stats / AI Insight */}
          <div className="glass-panel-cyan p-6 flex flex-col justify-between border-neonGreen/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-neonGreen/10 rounded-lg">
                <Wind className="text-neonGreen" size={20} />
              </div>
              <div>
                <div className="text-[10px] font-mono text-neonGreen/60 uppercase tracking-widest">AI_Insight</div>
                <div className="text-xs text-white/80 leading-relaxed font-sans">
                  Metabolic rate is peaking. Recommend <span className="text-neonGreen">20g Protein</span> in the next 45 mins.
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-[10px] font-mono uppercase">
                <span className="text-white/40">Recovery_Status</span>
                <span className="text-neonGreen">84%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-neonGreen shadow-neon-green"
                  initial={{ width: 0 }}
                  animate={{ width: '84%' }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Action Bar */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-4 z-50">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onNavigate(AppView.SmartInput)}
          className="w-16 h-16 rounded-full bg-black border-2 border-neonGreen shadow-neon-green-vibrant flex items-center justify-center text-neonGreen relative group"
        >
          <div className="absolute -inset-1 bg-neonGreen/20 rounded-full blur-md group-hover:bg-neonGreen/40 transition-all"></div>
          <Plus size={32} strokeWidth={2.5} className="relative z-10" />
        </motion.button>
      </div>

      {/* Quick Access HUD */}
      <div className="fixed bottom-8 left-6 right-6 flex justify-between items-center pointer-events-none">
        <div className="flex flex-col gap-1">
          <div className="h-[1px] w-12 bg-white/20"></div>
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Sector_07_Active</div>
        </div>
        <div className="flex flex-col gap-1 items-end">
          <div className="h-[1px] w-12 bg-white/20"></div>
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Sync_Stable</div>
        </div>
      </div>

      {showHydrationHistory && (
        <HydrationHistoryModal
          entries={hydrationEntries}
          onClose={() => setShowHydrationHistory(false)}
          onDelete={deleteHydrationEntry}
          onUpdate={updateHydrationEntry}
        />
      )}
    </div>
  );
};
