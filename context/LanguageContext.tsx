import React, { createContext, useContext, useState, useEffect } from 'react';
import { l10n, LanguageCode } from '../services/localizationService';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: string) => void;
  t: (key: any) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(l10n.getLanguage());

  const setLanguage = (lang: string) => {
    l10n.setLanguage(lang);
    setLanguageState(l10n.getLanguage());
  };

  const t = (key: any) => l10n.t(key);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
