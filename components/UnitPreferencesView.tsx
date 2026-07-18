
import React, { useState } from 'react';
import { ArrowLeft, Ruler, Scale, Droplets, Check } from 'lucide-react';
import { UserUnits } from '../types';

interface UnitPreferencesViewProps {
  currentUnits: UserUnits;
  onBack: () => void;
  onSave: (units: UserUnits) => void;
}

const UnitOption = ({ 
  label, 
  value, 
  isSelected, 
  onClick 
}: { 
  label: string; 
  value: string; 
  isSelected: boolean; 
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`flex-1 p-4 rounded-xl border transition-all duration-300 flex flex-col items-center justify-center gap-2 ${
      isSelected
        ? 'bg-neon-cyan/10 border-neon-cyan shadow-[0_0_15px_rgba(10,255,240,0.2)]'
        : 'bg-gray-800 border-white/5 hover:bg-white/5'
    }`}
  >
    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
      isSelected ? 'border-neon-cyan' : 'border-gray-500'
    }`}>
      {isSelected && <div className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse" />}
    </div>
    <span className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-gray-400'}`}>
      {label}
    </span>
    <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">
      {value}
    </span>
  </button>
);

export const UnitPreferencesView: React.FC<UnitPreferencesViewProps> = ({ currentUnits, onBack, onSave }) => {
  const [preferences, setPreferences] = useState<UserUnits>(currentUnits);

  const handleSave = () => {
    onSave(preferences);
  };

  return (
    <div className="min-h-screen bg-neon-bg text-white animate-fade-in pb-20 relative">
       {/* Circuit Background Pattern */}
       <div className="absolute inset-0 opacity-5 pointer-events-none" 
            style={{backgroundImage: 'radial-gradient(circle at 50% 50%, #0afff0 1px, transparent 1px)', backgroundSize: '30px 30px'}}>
       </div>

      {/* Header */}
      <header className="p-6 flex items-center gap-4 border-b border-white/10 bg-neon-card/50 backdrop-blur sticky top-0 z-20">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-300" />
        </button>
        <h1 className="text-xl font-bold tracking-tight text-neon-cyan">Unit Preferences</h1>
      </header>

      <div className="p-6 max-w-md mx-auto space-y-8 relative z-10">
        
        {/* Weight Section */}
        <div>
          <h2 className="text-xs font-mono uppercase tracking-widest text-white mb-4 flex items-center gap-2">
            <Scale size={16} className="text-neon-purple" /> Weight Units
          </h2>
          <div className="flex gap-4">
            <UnitOption 
              label="Kilograms" 
              value="kg" 
              isSelected={preferences.weight === 'kg'} 
              onClick={() => setPreferences({ ...preferences, weight: 'kg' })} 
            />
            <UnitOption 
              label="Pounds" 
              value="lb" 
              isSelected={preferences.weight === 'lb'} 
              onClick={() => setPreferences({ ...preferences, weight: 'lb' })} 
            />
          </div>
        </div>

        {/* Height Section */}
        <div>
          <h2 className="text-xs font-mono uppercase tracking-widest text-white mb-4 flex items-center gap-2">
            <Ruler size={16} className="text-neon-cyan" /> Height Units
          </h2>
          <div className="flex gap-4">
            <UnitOption 
              label="Centimeters" 
              value="cm" 
              isSelected={preferences.height === 'cm'} 
              onClick={() => setPreferences({ ...preferences, height: 'cm' })} 
            />
            <UnitOption 
              label="Feet & Inches" 
              value="ft/in" 
              isSelected={preferences.height === 'ft'} 
              onClick={() => setPreferences({ ...preferences, height: 'ft' })} 
            />
          </div>
        </div>

        {/* Hydration Section */}
        <div>
          <h2 className="text-xs font-mono uppercase tracking-widest text-white mb-4 flex items-center gap-2">
            <Droplets size={16} className="text-blue-400" /> Liquid Units
          </h2>
          <div className="flex gap-4">
            <UnitOption 
              label="Litres" 
              value="L" 
              isSelected={preferences.liquids === 'L'} 
              onClick={() => setPreferences({ ...preferences, liquids: 'L' })} 
            />
            <UnitOption 
              label="Fluid Ounces" 
              value="fl oz" 
              isSelected={preferences.liquids === 'oz'} 
              onClick={() => setPreferences({ ...preferences, liquids: 'oz' })} 
            />
          </div>
        </div>

      </div>

      {/* Footer Action */}
      <div className="fixed bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black to-transparent z-20">
        <div className="max-w-md mx-auto">
          <button 
            onClick={handleSave}
            className="w-full py-4 rounded-xl bg-green-500 text-black font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(34,197,94,0.4)] hover:bg-green-400 transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Check size={20} strokeWidth={3} />
            Apply Preferences
          </button>
        </div>
      </div>

    </div>
  );
};
