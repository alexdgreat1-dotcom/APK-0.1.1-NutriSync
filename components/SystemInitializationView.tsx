import React, { useState, useEffect } from 'react';
import { Loader2, Terminal, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface Language {
  id: string;
  name: string;
  native: string;
  greeting: string;
}

const LANGUAGES: Language[] = [
  { id: 'en', name: 'English', native: 'English', greeting: 'System initialized. I am Gemini-Sync. My goal is to merge your biometrics with advanced bioenergetics.' },
  { id: 'es', name: 'Spanish', native: 'Español', greeting: 'Sistema inicializado. Soy Gemini-Sync. Mi objetivo es fusionar tu biometría con la bioenergética avanzada.' },
  { id: 'pt', name: 'Portuguese', native: 'Português', greeting: 'Sistema inicializado. Eu sou o Gemini-Sync. Meu objetivo é fundir sua biometria com bioenergética avançada.' },
  { id: 'de', name: 'German', native: 'Deutsch', greeting: 'System initialisiert. Ich bin Gemini-Sync. Mein Ziel ist es, Ihre Biometrie mit fortschrittlicher Bioenergetik zu verschmelzen.' },
  { id: 'fr', name: 'French', native: 'Français', greeting: 'Système initialisé. Je suis Gemini-Sync. Mon but est de fusionner votre biométrie avec la bioénergétique avancée.' },
  { id: 'it', name: 'Italian', native: 'Italiano', greeting: 'Sistema inizializzato. Sono Gemini-Sync. Il mio obiettivo è fondere la tua biometria con la bioenergetica avanzata.' },
  { id: 'ru', name: 'Russian', native: 'Русский', greeting: 'Система инициализирована. Я Gemini-Sync. Моя цель — объединить ваши биометрические данные с передовой биоэнергетикой.' },
];

interface SystemInitializationViewProps {
  onComplete: (language: string) => void;
}

export const SystemInitializationView: React.FC<SystemInitializationViewProps> = ({ onComplete }) => {
  const { setLanguage, t } = useLanguage();
  const [selectedLang, setSelectedLang] = useState<Language | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showGreeting, setShowGreeting] = useState(false);

  const handleLanguageSelect = (lang: Language) => {
    setSelectedLang(lang);
    setIsDownloading(true);
    setProgress(0);
  };

  useEffect(() => {
    if (isDownloading) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsDownloading(false);
            setShowGreeting(true);
            if (selectedLang) {
              setLanguage(selectedLang.id);
            }
            return 100;
          }
          return prev + 10;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isDownloading, selectedLang, setLanguage]);

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-6 z-[200] animate-fade-in overflow-hidden">
      {/* Cinematic Overlays */}
      <div className="absolute inset-0 scanline-overlay opacity-30" />
      <div className="absolute inset-0 cinematic-glow" />
      
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(0,255,159,0.15) 1px, transparent 0)', backgroundSize: '32px 32px'}}>
      </div>

      <div className="max-w-lg w-full flex flex-col gap-12 relative z-10">
        
        <header className="text-center w-full space-y-2">
          <div className="flex flex-col items-center justify-center">
            <h1 className="text-2xl font-futuristic text-white tracking-[0.5em] uppercase neon-emerald-text-glow">
              {t('system_initialization')}
            </h1>
            <div className="flex items-center gap-4 mt-1">
              <div className="h-[1px] w-12 bg-neonGreen/30"></div>
              <span className="text-[10px] font-mono text-neonGreen/60 uppercase tracking-[0.3em] font-bold">
                {t('nutritional_protocol')} V4.0
              </span>
              <div className="h-[1px] w-12 bg-neonGreen/30"></div>
            </div>
          </div>
        </header>

        {!showGreeting ? (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-2 gap-4">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => handleLanguageSelect(lang)}
                  disabled={isDownloading}
                  className={`flex flex-col items-center justify-center p-5 rounded-2xl border transition-all duration-500 group relative overflow-hidden ${
                    selectedLang?.id === lang.id 
                      ? 'border-neonGreen bg-neonGreen/10 shadow-[0_0_20px_rgba(0,255,159,0.2)]' 
                      : 'border-white/5 bg-black/60 text-white/30 hover:border-neonGreen/30 hover:bg-neonGreen/5'
                  }`}
                >
                  {selectedLang?.id === lang.id && (
                    <div className="absolute inset-0 bg-neonGreen/5 animate-pulse" />
                  )}
                  <span className={`text-sm font-mono font-black tracking-widest ${selectedLang?.id === lang.id ? 'text-neonGreen' : 'group-hover:text-white/80'}`}>
                    {lang.native}
                  </span>
                  <span className="text-[8px] font-mono opacity-40 uppercase tracking-[0.2em] mt-1">{lang.name}</span>
                </button>
              ))}
            </div>

            {isDownloading && (
              <div className="space-y-3 animate-fade-in bg-black/40 p-4 rounded-xl border border-white/5">
                <div className="flex justify-between items-center font-mono text-[10px]">
                  <div className="flex items-center gap-2">
                    <Loader2 size={12} className="text-neonGreen animate-spin" />
                    <span className="text-white/60 uppercase tracking-widest">{t('downloading_neural_assets')}</span>
                  </div>
                  <span className="text-neonGreen font-bold">{progress}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-neonGreen shadow-[0_0_10px_#00FF9F] transition-all duration-100" 
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-10 animate-fade-in">
            <div className="bg-black/80 border border-neonGreen/40 p-8 rounded-3xl relative group shadow-[0_0_40px_rgba(0,255,159,0.1)] backdrop-blur-md">
              {/* Corner Accents */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-neonGreen rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-neonGreen rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-neonGreen rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-neonGreen rounded-br-lg" />

              <div className="absolute -top-3 left-8 px-3 bg-black border border-neonGreen/30 rounded-full text-[9px] font-mono text-neonGreen font-bold uppercase tracking-[0.2em]">
                {t('neural_link_established')}
              </div>

              <p className="text-sm font-mono text-white leading-relaxed tracking-tight text-center">
                '{selectedLang?.greeting}'
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-neonGreen animate-ping" />
                <span className="text-[10px] font-mono text-neonGreen font-bold uppercase tracking-[0.3em]">
                  {t('gemini_sync_active')}
                </span>
              </div>
            </div>

            <button
              onClick={() => onComplete(selectedLang?.name || 'English')}
              className="w-full py-6 rounded-full bg-neonGreen text-black font-sans font-bold text-sm uppercase tracking-[0.5em] shadow-[0_0_30px_rgba(0,255,159,0.5)] hover:shadow-[0_0_50px_rgba(0,255,159,0.7)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-4 group"
            >
              {t('initialize_protocol')}
              <ChevronRight size={22} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {/* TERMINAL FOOTER */}
        <div className="mt-auto pt-6 border-t border-white/10">
          <div className="flex items-center justify-between font-mono text-[9px] text-white/30 uppercase tracking-[0.2em]">
            <div className="flex items-center gap-2">
              <Terminal size={12} className="text-neonGreen/50" />
              <span>{t('status')}: {isDownloading ? t('status_syncing') : showGreeting ? t('status_ready') : t('status_awaiting')}</span>
            </div>
            <div className="flex items-center gap-4">
              <span>Enc_Mode: AES_256</span>
              <span className="text-neonGreen/40">v4.0.5_STABLE</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
