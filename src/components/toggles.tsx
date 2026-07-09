import { Moon, Sun, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-settings";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useApp();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className={className}
      aria-label="Toggle theme"
    >
      {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
}

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, toggleLang } = useApp();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLang}
      className={className}
      aria-label="Toggle language"
    >
      <Languages className="h-4 w-4" />
      <span className="font-semibold">{lang === "bn" ? "EN" : "বাং"}</span>
    </Button>
  );
}
