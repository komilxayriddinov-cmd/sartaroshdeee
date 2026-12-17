import { createContext, useContext, useState, useEffect } from 'react';
import uz from '../i18n/uz';
import ru from '../i18n/ru';
import en from '../i18n/en';

const DICTIONARIES = { uz, ru, en };

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('sartaroshdeee_lang');
    return DICTIONARIES[saved] ? saved : 'uz';
  });

  useEffect(() => {
    localStorage.setItem('sartaroshdeee_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = DICTIONARIES[lang];

  /** Helper to pick localized field from { uz, ru, en } object */
  const pick = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.en || obj.uz || obj.ru || '';
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
