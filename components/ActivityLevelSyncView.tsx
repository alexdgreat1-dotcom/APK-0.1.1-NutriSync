
import React, { useState, useEffect } from 'react';
import { ChevronRight, Activity, Zap, Move, Target, Flame } from 'lucide-react';
import { ActivityLevel } from '../types';
import { l10n } from '../services/localizationService';

interface ActivityLevelSyncViewProps {
  onComplete: (level: ActivityLevel) => void;
}

interface ActivityModule {
  id: ActivityLevel;
  label: string;
  description: string;
  pal: number;
  colorName: 'surgicalBlue' | 'neonGreen' | 'neonRed';
  accentHex: string;
  icon: React.ElementType;
}

const getModules = (): ActivityModule[] => [
  {
    id: ActivityLevel.Sedentary,
    label: l10n.t('sedentary').toUpperCase(),
    description: 'Minimal movement. Office-based or passive lifestyle.',
    pal: 1.2,
    colorName: 'surgicalBlue',
    accentHex: '#00E5FF',
    icon: Move,
  },
  {
    id: ActivityLevel.LightlyActive,
    label: l10n.t('lightly_active').toUpperCase(),
    description: 'Light exercise or walking 1-3 days per week.',
    pal: 1.375,
    colorName: 'surgicalBlue',
    accentHex: '#00E5FF',
    icon: Target,
  },
  {
    id: ActivityLevel.ModeratelyActive,
    label: l10n.t('moderately_active').toUpperCase(),
    description: 'Moderate exercise or sports 3-5 days per week.',
    pal: 1.55,
    colorName: 'neonGreen',
    accentHex: '#00FF99',
    icon: Activity,
  },
  {
    id: ActivityLevel.Active,
    label: l10n.t('active').toUpperCase(),
    description: 'Hard exercise or intense sports 6-7 days per week.',
    pal: 1.725,
    colorName: 'neonGreen',
    accentHex: '#00FF99',
    icon: Flame,
  },
  {
    id: ActivityLevel.VeryActive,
    label: l10n.t('very_active').toUpperCase(),
    description: 'Intense daily training, physical job, or competitive sports.',
    pal: 1.9,
    colorName: 'neonRed',
    accentHex: '#FF3131',
    icon: Zap,
  }
];

export const ActivityLevelSyncView: React.FC<ActivityLevelSyncViewProps> = ({ onComplete }) => {
  const [selectedId, setSelectedId] = useState<ActivityLevel>(ActivityLevel.ModeratelyActive);
  const [sensorValue, setSensorValue] = useState(0);

  const modules = getModules();
  const activeModule = modules.find(m => m.id === selectedId) || modules[2];

  // Simulated sensor reading effect
  useEffect(() => {
    const interval = setInterval(() => {
      // Flicker around the PAL value
      const flicker = (Math.random() - 0.5) * 0.005;
      setSensorValue(activeModule.pal + flicker);
    }, 150);
    return () => clearInterval(interval);
  }, [activeModule.pal]);

  // Helper to get color classes (avoiding dynamic Tailwind strings)
  const getBorderColor = (color: string, isSelected: boolean) => {
    if (!isSelected) return 'border-white/10';
    if (color === 'surgicalBlue') return 'border-surgicalBlue';
    if (color === 'neonGreen') return 'border-neonGreen';
    if (color === 'neonRed') return 'border-neonRed';
    return 'border-white/10';
  };

  const getIconBorderColor = (color: string, isSelected: boolean) => {
    if (!isSelected) return 'border-white/5';
    if (color === 'surgicalBlue') return 'border-surgicalBlue/40';
    if (color === 'neonGreen') return 'border-neonGreen/40';
    if (color === 'neonRed') return 'border-neonRed/40';
    return 'border-white/5';
  };

  const getTextColor = (color: string, isSelected: boolean) => {
    if (!isSelected) return 'text-white/20';
    if (color === 'surgicalBlue') return 'text-surgicalBlue';
    if (color === 'neonGreen') return 'text-neonGreen';
    if (color === 'neonRed') return 'text-neonRed';
    return 'text-white/20';
  };

  const getBgColor = (color: string) => {
    if (color === 'surgicalBlue') return 'bg-surgicalBlue';
    if (color === 'neonGreen') return 'bg-neonGreen';
    if (color === 'neonRed') return 'bg-neonRed';
    return 'bg-white';
  };

  const getGradient = (color: string) => {
    if (color === 'surgicalBlue') return 'from-surgicalBlue/20';
    if (color === 'neonGreen') return 'from-neonGreen/20';
    if (color === 'neonRed') return 'from-neonRed/20';
    return 'from-white/10';
  };

  return (
    <div className="fixed inset-0 bg-midnight flex flex-col items-center justify-center p-6 z-50 animate-fade-in overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '32px 32px'}}>
      </div>

      <div className="max-w-md w-full flex flex-col gap-8 relative z-10">
        
        <header className="text-center w-full">
          <h2 className="text-lg font-futuristic text-white tracking-[0.3em] uppercase">{l10n.t('calibrating_baseline')}</h2>
          <div className="flex items-center justify-center gap-2 mt-1">
             <div className="h-[1px] w-8 bg-white/10"></div>
             <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Selection Module v1.2</span>
             <div className="h-[1px] w-8 bg-white/10"></div>
          </div>
          <p className="mt-4 text-[10px] font-mono text-white/30 leading-relaxed max-w-[280px] mx-auto uppercase tracking-tighter">
            {l10n.t('pal_description')}
          </p>
        </header>

        {/* VERTICAL STACK OF MODULES */}
        <div className="flex flex-col gap-3">
          {modules.map((module) => {
            const isSelected = selectedId === module.id;
            const color = module.colorName;
            const Icon = module.icon;
            
            return (
              <button
                key={module.id}
                onClick={() => setSelectedId(module.id)}
                className={`
                  w-full group relative flex items-center justify-between px-6 py-4 rounded-xl border transition-all duration-200
                  ${isSelected 
                    ? `${getBorderColor(color, true)} bg-gradient-to-r ${getGradient(color)} to-transparent` 
                    : 'border-white/10 bg-black/20 hover:border-white/20'
                  }
                `}
                style={{
                  boxShadow: isSelected ? `0 0 25px ${module.accentHex}55` : 'none'
                }}
              >
                {/* Selection Indicator */}
                {isSelected && (
                  <div 
                    className={`absolute left-0 top-0 bottom-0 w-1 ${getBgColor(color)} rounded-l-xl`}
                  />
                )}

                <div className="flex items-center gap-4 text-left">
                  <div className={`
                    w-10 h-10 flex items-center justify-center rounded-lg border transition-colors duration-200 shrink-0
                    ${getIconBorderColor(color, isSelected)} ${getTextColor(color, isSelected)}
                  `}>
                    <Icon size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className={`
                      font-mono text-sm font-bold uppercase tracking-wider transition-colors duration-200
                      ${isSelected ? 'text-white' : 'text-white/30'}
                    `}>
                      {module.label}
                    </span>
                    <span className={`
                      font-mono text-[10px] lowercase tracking-tight transition-colors duration-200
                      ${isSelected ? 'text-white/70' : 'text-white/10'}
                    `}>
                      {module.description}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`
                    font-mono text-xs transition-colors duration-200
                    ${isSelected ? getTextColor(color, true) : 'text-white/10'}
                  `}>
                    {module.pal.toFixed(3)}
                  </span>
                  <div className={`
                    w-4 h-4 rounded-full border flex items-center justify-center transition-all duration-200
                    ${isSelected ? `${getBorderColor(color, true)} ${getBgColor(color)}/20` : 'border-white/10'}
                  `}>
                    {isSelected && <div className={`w-1.5 h-1.5 rounded-full ${getBgColor(color)}`} />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* TERMINAL OUTPUT */}
        <div className="bg-black/60 border border-white/5 p-4 rounded-lg font-mono text-[10px] space-y-1">
          <div className="flex items-center gap-2 text-white/40">
            <span className="text-neonGreen animate-pulse">●</span>
            <span>{l10n.t('analyzing_metabolic_speed')}</span>
          </div>
          <div className="flex justify-between items-center pl-5">
            <span className="text-white/60 uppercase">{l10n.t('target_pal_value')}:</span>
            <span className={`text-sm font-bold ${getTextColor(activeModule.colorName, true)}`}>
              {activeModule.pal.toFixed(3)}
            </span>
          </div>
          <div className="flex justify-between items-center pl-5">
            <span className="text-white/40 uppercase">Sens_Load_Reading:</span>
            <span className={`text-[10px] font-bold ${getTextColor(activeModule.colorName, true)}`}>
              {sensorValue.toFixed(4)}
            </span>
          </div>
          <div className="pl-5 flex justify-between items-center pt-1 border-t border-white/5 mt-1">
            <span className="text-white/20 uppercase tracking-tighter">Status:</span>
            <span className="text-neonGreen font-bold uppercase">Calibration_Complete</span>
          </div>
        </div>

        {/* ACTION BUTTON */}
        <button 
          onClick={() => onComplete(activeModule.id)}
          className={`
            w-full py-5 rounded-2xl font-futuristic text-black font-black text-sm uppercase tracking-[0.4em] transition-all duration-300 flex items-center justify-center gap-3
            ${getBgColor(activeModule.colorName)} shadow-lg
          `}
          style={{ boxShadow: `0 10px 30px ${activeModule.accentHex}44` }}
        >
          {l10n.t('confirm_activities')}
          <ChevronRight size={20} strokeWidth={3} />
        </button>

      </div>
    </div>
  );
};



