
import React from 'react';
import { Dumbbell, Bike, Waves, Zap, Heart, Target, Trophy, Activity, Check } from 'lucide-react';

interface Discipline {
  id: string;
  name: string;
  category: string;
  icon: React.ElementType;
}

const DISCIPLINES: Discipline[] = [
  { id: 'bb', name: 'Bodybuilding', category: 'Strength', icon: Dumbbell },
  { id: 'run', name: 'Running', category: 'Cardio', icon: Target },
  { id: 'cyc', name: 'Cycling', category: 'Cardio', icon: Bike },
  { id: 'swi', name: 'Swimming', category: 'Full Body', icon: Waves },
  { id: 'cf', name: 'CrossFit', category: 'High Intensity', icon: Zap },
  { id: 'yog', name: 'Yoga', category: 'Mindfulness', icon: Heart },
  { id: 'box', name: 'Boxing', category: 'Combat', icon: Trophy },
  { id: 'pil', name: 'Pilates', category: 'Core', icon: Activity },
];

interface DisciplineSelectionProps {
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export const DisciplineSelection: React.FC<DisciplineSelectionProps> = ({ selectedIds, onToggle }) => {
  return (
    <div className="space-y-6 animate-fade-in pb-4">
      <div className="grid grid-cols-2 gap-3">
        {DISCIPLINES.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedIds.includes(item.id);

          return (
            <button
              key={item.id}
              onClick={() => onToggle(item.id)}
              className={`relative flex flex-col items-start p-4 rounded-2xl border-2 transition-all duration-300 transform active:scale-95 ${
                isSelected 
                  ? 'bg-[#10b981]/10 border-[#10b981] shadow-[0_0_20px_rgba(16,185,129,0.15)]' 
                  : 'bg-white/5 border-white/5 hover:border-white/20'
              }`}
            >
              <div className={`p-2.5 rounded-xl mb-3 transition-colors ${
                isSelected ? 'bg-[#10b981] text-black' : 'bg-white/5 text-gray-500'
              }`}>
                <Icon size={20} />
              </div>

              <div className="text-left">
                <span className={`block text-xs font-black uppercase tracking-tight font-mono ${
                  isSelected ? 'text-[#10b981]' : 'text-white'
                }`}>
                  {item.name}
                </span>
                <span className="text-[9px] text-gray-500 font-mono uppercase tracking-widest mt-0.5 block">
                  {item.category}
                </span>
              </div>

              {isSelected && (
                <div className="absolute top-2 right-2 bg-[#10b981] rounded-full p-0.5">
                  <Check size={10} strokeWidth={4} className="text-black" />
                </div>
              )}
              
              {/* HUD Detail */}
              <div className={`absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 rounded-br-xl transition-opacity ${
                isSelected ? 'border-[#10b981] opacity-100' : 'opacity-0'
              }`} />
            </button>
          );
        })}
      </div>

      <div className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center gap-3">
        <Activity size={14} className="text-neon-cyan" />
        <p className="text-[9px] font-mono text-gray-500 uppercase tracking-tighter leading-tight">
          La selección de múltiples disciplinas nos permite calibrar los <span className="text-neon-cyan">valores MET</span> para mayor precisión en tu gasto calórico diario.
        </p>
      </div>
    </div>
  );
};
