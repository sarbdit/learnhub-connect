import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, GraduationCap, LogIn, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle, LanguageToggle } from "@/components/toggles";
import { useApp, useLocalized } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { AdmissionDialog } from "@/components/AdmissionForm";

const navKeys = [
  { key: "nav.about", href: "#about" },
  { key: "nav.courses", href: "#courses" },
  { key: "nav.teachers", href: "#teachers" },
  { key: "nav.gallery", href: "#gallery" },
  { key: "nav.notices", href: "#notices" },
  { key: "nav.faq", href: "#faq" },
  { key: "nav.contact", href: "#contact" },
];

export function Navbar() {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const name = localized(institution, "name") || t("app.name");

  return (
    <header className="no-print sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-card">
            <GraduationCap className="h-6 w-6" />
          </span>
          <span className="truncate text-lg font-extrabold text-foreground sm:text-xl">{name}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navKeys.map((n) => (
            <a
              key={n.key}
              href={n.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t(n.key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <LanguageToggle className="hidden sm:inline-flex" />
          <ThemeToggle className="hidden sm:inline-flex" />
          {user ? (
            <Button size="sm" onClick={() => navigate({ to: "/dashboard" })} className="hidden sm:inline-flex">
              <LayoutDashboard className="h-4 w-4" /> {t("nav.dashboard")}
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate({ to: "/auth" })}
              className="hidden sm:inline-flex"
            >
              <LogIn className="h-4 w-4" /> {t("nav.login")}
            </Button>
          )}
          <AdmissionDialog>
            <Button size="sm" variant="hero" className="hidden md:inline-flex">
              {t("nav.admission")}
            </Button>
          </AdmissionDialog>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <div className="mt-8 flex flex-col gap-1">
                {navKeys.map((n) => (
                  <a
                    key={n.key}
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {t(n.key)}
                  </a>
                ))}
                <div className="my-2 flex items-center gap-2">
                  <LanguageToggle />
                  <ThemeToggle />
                </div>
                {user ? (
                  <Button onClick={() => navigate({ to: "/dashboard" })}>
                    <LayoutDashboard className="h-4 w-4" /> {t("nav.dashboard")}
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => navigate({ to: "/auth" })}>
                    <LogIn className="h-4 w-4" /> {t("nav.login")}
                  </Button>
                )}
                <AdmissionDialog>
                  <Button variant="hero">{t("nav.admission")}</Button>
                </AdmissionDialog>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
