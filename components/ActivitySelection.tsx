import React from 'react';
import { Monitor, PersonStanding, Footprints, Hammer, Check, Zap } from 'lucide-react';
import { ActivityLevel } from '../types';

interface ActivityCardProps {
  level: ActivityLevel;
  title: string;
  description: string;
  icon: React.ElementType;
  isSelected: boolean;
  onSelect: (level: ActivityLevel) => void;
}

const EMERALD = "#10b981";

const ActivityCard: React.FC<ActivityCardProps> = ({ 
  level, 
  title, 
  description, 
  icon: Icon, 
  isSelected, 
  onSelect 
}) => {
  return (
    <button
      onClick={() => onSelect(level)}
      className={`w-full group relative flex items-start gap-4 p-5 rounded-2xl border-2 transition-all duration-300 transform active:scale-[0.98] ${
        isSelected 
          ? 'bg-[#10b981]/10 border-[#10b981] shadow-[0_0_25px_rgba(16,185,129,0.2)]' 
          : 'bg-white/5 border-white/10 hover:border-white/30 hover:bg-white/10'
      }`}
    >
      <div className={`p-3 rounded-xl transition-all duration-300 ${
        isSelected ? 'bg-[#10b981] text-black' : 'bg-white/5 text-gray-500 group-hover:text-gray-300'
      }`}>
        <Icon size={24} strokeWidth={isSelected ? 2.5 : 2} />
      </div>
      
      <div className="flex-1 text-left">
        <div className="flex justify-between items-center mb-1">
          <h3 className={`font-mono text-xs font-black uppercase tracking-widest ${
            isSelected ? 'text-[#10b981]' : 'text-white'
          }`}>
            {title}
          </h3>
          {isSelected && (
            <div className="bg-[#10b981] rounded-full p-0.5 animate-bounce">
              <Check size={12} strokeWidth={4} className="text-black" />
            </div>
          )}
        </div>
        <p className="text-[11px] font-sans leading-relaxed text-gray-500 group-hover:text-gray-400 transition-colors">
          {description}
        </p>
      </div>

      {/* HUD Decorative Corner */}
      <div className={`absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 rounded-tr-xl transition-opacity duration-300 ${
        isSelected ? 'border-[#10b981] opacity-100' : 'opacity-0'
      }`} />
    </button>
  );
};

interface ActivitySelectionProps {
  selectedLevel?: ActivityLevel;
  onSelect: (level: ActivityLevel) => void;
}

export const ActivitySelection: React.FC<ActivitySelectionProps> = ({ selectedLevel, onSelect }) => {
  const options = [
    {
      level: ActivityLevel.Sedentary,
      title: "Sedentario",
      description: "Paso la mayor parte del tiempo sentado (ej. oficina, programador, conductor).",
      icon: Monitor
    },
    {
      level: ActivityLevel.LightlyActive,
      title: "Ligero",
      description: "Paso gran parte del tiempo de pie o caminando (ej. maestro, ventas, enfermería).",
      icon: PersonStanding
    },
    {
      level: ActivityLevel.ModeratelyActive,
      title: "Moderado",
      description: "Actividad física constante durante el turno (ej. mesero, cartero, limpieza).",
      icon: Footprints
    },
    {
      level: ActivityLevel.Active,
      title: "Intenso",
      description: "Esfuerzo físico pesado diario (ej. construcción, agricultura, mudanzas).",
      icon: Hammer
    }
  ];

  return (
    <div className="space-y-4 animate-fade-in pb-4">
      <div className="space-y-3">
        {options.map((opt) => (
          <ActivityCard
            key={opt.level}
            level={opt.level}
            title={opt.title}
            description={opt.description}
            icon={opt.icon}
            isSelected={selectedLevel === opt.level}
            onSelect={onSelect}
          />
        ))}
      </div>

      <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center gap-4 group hover:bg-[#10b981]/5 transition-all duration-500">
        <div className="bg-[#10b981]/20 p-2 rounded-full">
          <Zap size={16} className="text-[#10b981] animate-pulse" />
        </div>
        <p className="text-[10px] font-mono leading-tight text-gray-500 uppercase tracking-tighter">
          Esto nos ayuda a calcular tu gasto energético diario con un <span className="text-[#10b981] font-black">25% más de precisión</span>.
        </p>
      </div>
    </div>
  );
};