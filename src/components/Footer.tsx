import { useApp } from "@/lib/app-settings";
import { Phone, ExternalLink } from "lucide-react";

export function Footer() {
  const { t } = useApp();
  const year = new Date().getFullYear();
  return (
    <footer className="no-print border-t border-border bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <p className="text-sm opacity-90">
            © {year} · {t("footer.rights")}
          </p>
          <div className="flex flex-col items-center gap-1 text-sm sm:flex-row sm:gap-4">
            <a
              href="https://www.sarbd.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-gold transition-opacity hover:opacity-80"
            >
              {t("footer.madeBy")}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="tel:01612418485"
              className="inline-flex items-center gap-1 opacity-90 transition-opacity hover:opacity-100"
            >
              <Phone className="h-3.5 w-3.5" />
              {t("contact.hotline")}: 01612418485
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
