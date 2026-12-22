import { useEffect, useState } from 'react';

import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '../../lib/portfolio/constants';

export function useLanguagePreference() {
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem('portfolio-language');
    if (SUPPORTED_LANGUAGES.includes(storedLanguage)) {
      setLanguage(storedLanguage);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem('portfolio-language', language);
    document.documentElement.lang = language;
  }, [language]);

  return { language, setLanguage };
}
