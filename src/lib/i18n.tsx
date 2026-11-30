import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "zh" | "en";
type Ctx = { lang: Lang; ready: boolean; setLang: (l: Lang) => void; tx: (en: string, zh: string) => string };

const I18nContext = createContext<Ctx | null>(null);
const KEY = "playberry.lang";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("zh");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "zh") setLangState(saved);
    setReady(true);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem(KEY, l);
  };
  const tx = (en: string, zh: string) => (lang === "zh" ? zh : en);
  return <I18nContext.Provider value={{ lang, ready, setLang, tx }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
