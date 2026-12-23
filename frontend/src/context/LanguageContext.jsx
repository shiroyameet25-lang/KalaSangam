import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AVAILABLE_LANGUAGES,
  LANGUAGE_STORAGE_KEY,
  LOCALES,
  resolveTranslation,
} from '../i18n';

const LanguageContext = createContext(null);

function readStoredLanguage() {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && Object.prototype.hasOwnProperty.call(LOCALES, saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() =>
    typeof window === 'undefined' ? 'en' : readStoredLanguage()
  );

  // Persist choice and update document lang attribute cleanly (no reload)
  useEffect(() => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((nextLang) => {
    if (Object.prototype.hasOwnProperty.call(LOCALES, nextLang)) {
      setLanguageState(nextLang);
    }
  }, []);

  const t = useCallback(
    (key, vars, fallback) => resolveTranslation(language, key, vars, fallback),
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      currentLanguage: language,
      setLanguage,
      t,
      availableLanguages: AVAILABLE_LANGUAGES,
    }),
    [language, setLanguage, t]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguageContext() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside a LanguageProvider');
  }
  return ctx;
}
