import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Globe, Check } from 'lucide-react';

const LANGUAGES = [
  { id: 'en', name: 'English', native: 'English' },
  { id: 'es', name: 'Spanish', native: 'Español' },
  { id: 'pt', name: 'Portuguese', native: 'Português' },
  { id: 'de', name: 'German', native: 'Deutsch' },
  { id: 'fr', name: 'French', native: 'Français' },
  { id: 'it', name: 'Italian', native: 'Italiano' },
  { id: 'ru', name: 'Russian', native: 'Русский' },
];

export const LanguageSelector: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="grid grid-cols-2 gap-3 p-4">
      {LANGUAGES.map((lang) => {
        const isSelected = language === lang.id;
        return (
          <button
            key={lang.id}
            onClick={() => setLanguage(lang.id)}
            className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-300 group ${
              isSelected 
                ? 'border-neonGreen bg-neonGreen/10 shadow-neon-green' 
                : 'border-white/5 bg-black/40 text-white/20 hover:border-white/20'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`text-sm font-mono font-bold ${isSelected ? 'text-white' : 'group-hover:text-white/60'}`}>
                {lang.native}
              </span>
              {isSelected && <Check size={12} className="text-neonGreen" />}
            </div>
            <span className="text-[8px] font-mono opacity-40 uppercase tracking-tighter">{lang.name}</span>
          </button>
        );
      })}
    </div>
  );
};
