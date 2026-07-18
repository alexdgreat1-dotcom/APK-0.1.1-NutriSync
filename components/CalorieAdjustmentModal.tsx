import React, { useState, useEffect } from 'react';
import { X, Check, Target, Zap, AlertTriangle, Calculator, Activity } from 'lucide-react';
import { UserProfile, Goal } from '../types';

interface CalorieAdjustmentModalProps {
  userProfile: UserProfile;
  onClose: () => void;
  onSave: (newGoal: number) => void;
}

export const CalorieAdjustmentModal: React.FC<CalorieAdjustmentModalProps> = ({ userProfile, onClose, onSave }) => {
  const [manualGoal, setManualGoal] = useState<number | ''>(userProfile.dailyCalorieGoal);
  const [warning, setWarning] = useState<string | null>(null);

  // Calculate recommendation context
  const maintenance = userProfile.tdee;
  const goalDiff = userProfile.dailyCalorieGoal - userProfile.tdee;
  const goalLabel = goalDiff < 0 ? 'Deficit' : goalDiff > 0 ? 'Surplus' : 'Maintenance';
  
  useEffect(() => {
    if (typeof manualGoal === 'number') {
      let msg: string | null = null;
      if (manualGoal < 1200) {
        msg = 'Warning: An intake below 1200 kcal is generally not recommended without medical supervision.';
      } else if (manualGoal > 5000) {
         msg = 'Note: This is a very high caloric intake.';
      }
      
      const timer = setTimeout(() => setWarning(msg), 0);
      return () => clearTimeout(timer);
    }
  }, [manualGoal]);

  const handleSave = () => {
    if (manualGoal && typeof manualGoal === 'number') {
      onSave(manualGoal);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-neon-card border border-neon-cyan/30 rounded-2xl w-full max-w-md shadow-[0_0_40px_rgba(10,255,240,0.15)] relative overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-gray-900/50">
          <div className="flex items-center gap-2">
            <Target size={20} className="text-neon-cyan" />
            <div>
               <h2 className="text-lg font-bold text-white tracking-wide">Daily Calorie Target</h2>
               <p className="text-[10px] text-gray-400 font-mono uppercase tracking-widest">AI Optimization & Manual Override</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
            
            {/* AI Recommendation Card */}
            <div className="bg-gray-900/80 border border-white/10 rounded-xl p-4 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-2 opacity-20">
                  <Calculator size={40} className="text-neon-cyan" />
               </div>
               
               <h3 className="text-neon-cyan text-xs font-mono uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Zap size={12} className="fill-neon-cyan" /> AI Bio-Analysis
               </h3>

               <div className="grid grid-cols-2 gap-4 mb-2">
                  <div>
                     <span className="text-gray-400 text-[10px] uppercase block mb-1">TDEE (Maintenance)</span>
                     <span className="text-xl font-bold text-white font-mono">{maintenance} <span className="text-xs text-gray-500">kcal</span></span>
                  </div>
                  <div>
                     <span className="text-gray-400 text-[10px] uppercase block mb-1">Goal Adjustment ({userProfile.goal})</span>
                     <span className={`text-xl font-bold font-mono ${goalDiff < 0 ? 'text-green-400' : goalDiff > 0 ? 'text-orange-400' : 'text-blue-400'}`}>
                        {goalDiff > 0 ? '+' : ''}{goalDiff} <span className="text-xs text-gray-500">kcal</span>
                     </span>
                  </div>
               </div>
               <p className="text-[10px] text-gray-500 leading-relaxed mt-2 border-t border-white/5 pt-2">
                  *Calculated based on your BMR ({userProfile.bmr}), activity level ({userProfile.activityLevel}), and biometric profile.
               </p>
            </div>

            {/* Manual Edit Section */}
            <div>
               <label className="block text-xs font-mono uppercase tracking-widest text-neon-cyan mb-3">
                  My Daily Calorie Goal
               </label>
               <div className="relative">
                  <input
                    type="number"
                    value={manualGoal}
                    onChange={(e) => setManualGoal(e.target.value === '' ? '' : parseInt(e.target.value))}
                    className={`w-full bg-black border-2 rounded-xl p-4 text-3xl font-bold text-center text-white focus:outline-none transition-all font-mono placeholder-gray-700 ${
                       warning 
                         ? 'border-orange-500 focus:border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.2)]' 
                         : 'border-neon-cyan/50 focus:border-neon-cyan focus:shadow-[0_0_15px_rgba(10,255,240,0.3)]'
                    }`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-mono">kcal</span>
               </div>
               
               {/* Warning Message */}
               {warning && (
                  <div className="mt-3 flex items-start gap-2 text-orange-400 bg-orange-500/10 p-3 rounded-lg border border-orange-500/20 animate-fade-in">
                     <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                     <p className="text-xs leading-relaxed font-medium">{warning}</p>
                  </div>
               )}
            </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-white/10 bg-gray-900/50">
          <button 
            onClick={handleSave}
            disabled={manualGoal === '' || manualGoal < 500}
            className="w-full py-3 rounded-lg bg-neon-cyan text-black font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(10,255,240,0.3)] hover:bg-cyan-300 transition-all disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Check size={18} />
            Save Calorie Goal
          </button>
        </div>

      </div>
    </div>
  );
};