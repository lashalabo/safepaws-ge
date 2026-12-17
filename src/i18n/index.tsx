import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Lang } from '../types/domain';
import { en, type TranslationDict } from './en';
import { ka } from './ka';

const LANG_STORAGE_KEY = 'safepaws_lang';

interface I18nContextValue {
  lang: Lang;
  t: TranslationDict;
  toggleLang: () => void;
  setLang: (next: Lang) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ka' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'ka';
}

export function I18nProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [lang, setLangState] = useState<Lang>(readInitialLang);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => setLangState(next);
  const toggleLang = () =>
    setLangState((prev) => (prev === 'ka' ? 'en' : 'ka'));

  const t = lang === 'ka' ? ka : en;

  return (
    <I18nContext.Provider value={{ lang, t, toggleLang, setLang }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
