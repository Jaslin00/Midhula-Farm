"use client";
import {
  createContext,
  useContext,
  useSyncExternalStore,
  useEffect,
  type ReactNode,
} from "react";
type Language = "en" | "ml";
const key = "midhula_lang_pref";
let temporary: Language | undefined;
function current(): Language {
  if (temporary) return temporary;
  try {
    return localStorage.getItem(key) === "ml" ? "ml" : "en";
  } catch {
    return "en";
  }
}
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("mfh-language", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("mfh-language", listener);
  };
}
function setLang(lang: Language) {
  try {
    localStorage.setItem(key, lang);
    temporary = undefined;
  } catch {
    temporary = lang;
  }
  window.dispatchEvent(new Event("mfh-language"));
}
const Context = createContext<Language>("en");
export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, current, () => "en" as const);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle("font-ml", lang === "ml");
  }, [lang]);
  return <Context.Provider value={lang}>{children}</Context.Provider>;
}
export function useT() {
  return { lang: useContext(Context), setLang };
}
