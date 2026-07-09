import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { translations, type Lang } from "@/lib/translations";

export interface Institution {
  id: string;
  institution_type: string;
  name: string;
  name_bn: string | null;
  slogan: string | null;
  slogan_bn: string | null;
  logo_url: string | null;
  eiin: string | null;
  address: string | null;
  address_bn: string | null;
  phone: string | null;
  hotline: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  academic_year: string | null;
  default_language: string;
  map_embed_url: string | null;
  landing_content: Record<string, unknown>;
}

interface AppSettingsCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (key: string) => string;
  theme: "light" | "dark";
  toggleTheme: () => void;
  institution: Institution | null;
  institutionLoading: boolean;
}

const Ctx = createContext<AppSettingsCtx | null>(null);

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bn");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // hydrate from localStorage after mount (avoids SSR hydration mismatch)
  useEffect(() => {
    const savedLang = localStorage.getItem("sem_lang") as Lang | null;
    const savedTheme = localStorage.getItem("sem_theme") as "light" | "dark" | null;
    if (savedLang === "bn" || savedLang === "en") setLangState(savedLang);
    if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const { data: institution, isLoading: institutionLoading } = useQuery({
    queryKey: ["institution"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("institution_settings")
        .select("*")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as unknown as Institution | null;
    },
    staleTime: 60_000,
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("sem_lang", l);
  };
  const toggleLang = () => setLang(lang === "bn" ? "en" : "bn");
  const toggleTheme = () =>
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("sem_theme", next);
      return next;
    });

  const t = (key: string) => translations[lang][key] ?? translations.en[key] ?? key;

  return (
    <Ctx.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        theme,
        toggleTheme,
        institution: institution ?? null,
        institutionLoading,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within AppSettingsProvider");
  return ctx;
}

/** Pick a localized field, e.g. localized(inst, "name") -> name_bn when lang=bn */
export function useLocalized() {
  const { lang } = useApp();
  return (input: unknown, base: string): string => {
    const obj = input as Record<string, unknown> | null | undefined;
    if (!obj) return "";
    const bnVal = obj[`${base}_bn`] as string | undefined;
    const enVal = obj[base] as string | undefined;
    if (lang === "bn") return bnVal || enVal || "";
    return enVal || bnVal || "";
  };
}
