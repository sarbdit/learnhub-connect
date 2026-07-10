import { CalendarDays } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { getLandingContent } from "@/lib/landing-content";
import { Section, SectionHeading } from "@/components/landing/Section";

export function CalendarSection() {
  const { t, institution, lang } = useApp();
  const localized = useLocalized();
  const { calendar } = getLandingContent(institution);
  if (calendar.length === 0) return null;

  const fmt = (d?: string) => {
    if (!d) return "";
    const parsed = new Date(d);
    if (Number.isNaN(parsed.getTime())) return d;
    return parsed.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <Section id="calendar">
      <SectionHeading tag={t("lp.calendar.tag")} title={t("lp.calendar.title")} subtitle={t("lp.calendar.subtitle")} />
      <ul className="mx-auto max-w-3xl divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {calendar.map((c, i) => (
          <li key={i} className="flex items-center gap-4 p-4 sm:p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <CalendarDays className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">{localized(c, "title")}</p>
              {c.date && <p className="text-xs text-muted-foreground">{fmt(c.date)}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
