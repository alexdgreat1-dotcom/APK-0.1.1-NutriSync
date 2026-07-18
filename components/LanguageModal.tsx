import React, { useState, useEffect } from 'react';
import { X, Check, Globe, Save } from 'lucide-react';

interface LanguageOption {
  code: string;
  label: string;
  native: string;
}

interface LanguageModalProps {
  currentLanguage: string;
  onSelect: (language: string) => void;
  onClose: () => void;
}

const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', native: 'Default' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'it', label: 'Italian', native: 'Italiano' },
  { code: 'pt', label: 'Portuguese', native: 'Português' },
  { code: 'zh', label: 'Mandarin', native: '普通话' },
];

export const LanguageModal: React.FC<LanguageModalProps> = ({ currentLanguage, onSelect, onClose }) => {
  // STAGING STATE: Holds the selection before the user confirms.
  // Initialized with the currently active language.
  const [tempSelected, setTempSelected] = useState<string>(currentLanguage);

  // Sync state if props change (unlikely in modal but good practice)
  useEffect(() => {
    setTempSelected(currentLanguage);
  }, [currentLanguage]);

  const handleConfirm = () => {
    // EXECUTION STEP: Only now do we notify the parent (App) to change the global state
    onSelect(tempSelected);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-neon-card border border-white/10 rounded-2xl w-full max-w-sm shadow-[0_0_40px_rgba(10,255,240,0.1)] overflow-hidden flex flex-col relative max-h-[80vh]">
        
        {/* Decorative Top Line */}
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-neon-cyan to-transparent"></div>

        {/* Header */}
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-gray-900/50">
          <div className="flex items-center gap-2">
            <Globe size={18} className="text-neon-cyan" />
            <h2 className="text-lg font-bold text-white tracking-wide">
              Select Language
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* Language List - Selection Stage */}
        <div className="p-2 overflow-y-auto flex-1">
          <div className="space-y-1">
            {LANGUAGES.map((lang) => {
              // isActive: The language currently functioning in the app
              const isActive = currentLanguage === lang.label;
              // isSelected: The language the user just clicked (staged)
              const isSelected = tempSelected === lang.label;
              
              return (
                <button
                  key={lang.code}
                  onClick={() => setTempSelected(lang.label)} // STAGING: Only updates local state
                  className={`w-full p-4 rounded-xl flex items-center justify-between group transition-all duration-300 border ${
                    isSelected 
                      ? 'bg-neon-cyan/10 border-neon-cyan shadow-[0_0_15px_rgba(10,255,240,0.1)]' 
                      : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/5'
                  }`}
                >
                  <div className="flex flex-col items-start">
                    <span className={`text-sm font-bold ${isSelected ? 'text-neon-cyan' : 'text-gray-300'}`}>
                      {lang.native}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">
                      {lang.label} {lang.code === 'en' && '(Default)'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Indicator for currently active global language */}
                    {isActive && !isSelected && (
                      <span className="text-[10px] bg-gray-800 text-gray-400 px-2 py-0.5 rounded border border-white/10">ACTIVE</span>
                    )}
                    
                    {/* Checkmark for selection */}
                    {isSelected && (
                      <div className="bg-neon-cyan text-black p-1 rounded-full animate-bounce">
                        <Check size={14} strokeWidth={3} />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Footer - Execution Stage */}
        <div className="p-5 bg-gray-900/90 border-t border-white/5 backdrop-blur-md">
           <button 
            onClick={handleConfirm}
            className="w-full py-3 rounded-xl bg-neon-cyan text-black font-bold font-mono uppercase tracking-widest shadow-[0_0_20px_rgba(10,255,240,0.3)] hover:bg-cyan-300 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
           >
             <Save size={18} />
             Change Language
           </button>
           <p className="text-[10px] text-gray-500 text-center mt-3">
             Changes will be applied globally upon confirmation.
           </p>
        </div>

      </div>
    </div>
  );
};