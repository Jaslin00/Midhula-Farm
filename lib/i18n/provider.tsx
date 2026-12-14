"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { en, TranslationDictionary } from "./en";
import { ml } from "./ml";

type Language = "en" | "ml";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: TranslationDictionary;
  showInitialModal: boolean;
  setShowInitialModal: (show: boolean) => void;
  selectLanguageAndClose: (chosenLang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

const PREF_KEY = "midhula_lang_pref";
const CHOSEN_KEY = "midhula_lang_chosen";

function applyLanguageToDOM(selectedLang: Language) {
  document.documentElement.lang = selectedLang;
  if (selectedLang === "ml") {
    document.documentElement.classList.add("font-ml");
  } else {
    document.documentElement.classList.remove("font-ml");
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");
  const [showInitialModal, setShowInitialModal] = useState<boolean>(false);

  useEffect(() => {
    const init = window.setTimeout(() => {
      try {
        const alreadyChosen = localStorage.getItem(CHOSEN_KEY);
        const savedLang = localStorage.getItem(PREF_KEY) as Language | null;

        if (!alreadyChosen) {
          // If first visit, show the initial language selection gatekeeper
          setShowInitialModal(true);
        }

        if (savedLang === "en" || savedLang === "ml") {
          setLangState(savedLang);
          applyLanguageToDOM(savedLang);
        } else {
          applyLanguageToDOM("en");
        }
      } catch {
        // In case localStorage is blocked
        setShowInitialModal(true);
      }
    }, 0);
    return () => clearTimeout(init);
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    try {
      localStorage.setItem(PREF_KEY, newLang);
      localStorage.setItem(CHOSEN_KEY, "true");
    } catch {
      // safe fallback
    }
    applyLanguageToDOM(newLang);
  };

  const selectLanguageAndClose = (chosenLang: Language) => {
    setLang(chosenLang);
    setShowInitialModal(false);
  };

  const toggleLang = () => {
    setLang(lang === "en" ? "ml" : "en");
  };

  const t = lang === "ml" ? ml : en;

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        showInitialModal,
        setShowInitialModal,
        selectLanguageAndClose,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useT() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useT must be used within a LanguageProvider");
  }
  return context;
}
