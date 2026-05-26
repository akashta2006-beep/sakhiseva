import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, getTranslation } from '../i18n/translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || localStorage.getItem('sakhi-lang') || 'en';
  });

  const t = (key) => getTranslation(language, key);

  const applyGoogleTranslate = (lang) => {
    try {
      const select = document.querySelector('.goog-te-combo');
      if (select) {
        select.value = lang;
        select.dispatchEvent(new Event('change'));
      } else {
        // Retry if script has not fully loaded in the browser
        setTimeout(() => applyGoogleTranslate(lang), 400);
      }
    } catch (e) {
      console.warn("Google Translate widget was not ready:", e);
    }
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
    localStorage.setItem('sakhi-lang', lang);
    applyGoogleTranslate(lang);
    
    // Dispatch a custom event to notify external listeners (like voice system)
    window.dispatchEvent(new CustomEvent('sakhiLanguageChanged', { detail: lang }));
  };

  // Sync Google Translate iframe with current user lang choice on load
  useEffect(() => {
    if (language !== 'en') {
      setTimeout(() => applyGoogleTranslate(language), 800);
    }
    // Also ensure it is saved under both keys initially
    localStorage.setItem('language', language);
    localStorage.setItem('sakhi-lang', language);
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, t, changeLanguage, translations }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

