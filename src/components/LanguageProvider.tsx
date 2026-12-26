'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { dict, type Lang } from '../lib/i18n';

type LanguageContextType = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (typeof dict)[Lang];
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ja');

  useEffect(() => {
    const saved = localStorage.getItem('myne_lang');
    if (saved === 'ja' || saved === 'en') {
      setLangState(saved);
    } else {
      // 基本日本人向けなのでデフォルトは ja
      setLangState('ja');
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem('myne_lang', next);
  };

  const toggleLang = () => {
    setLang(lang === 'ja' ? 'en' : 'ja');
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: dict[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}