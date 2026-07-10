import { Award, Star } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { getLandingContent } from "@/lib/landing-content";
import { Section, SectionHeading } from "@/components/landing/Section";

export function SuccessSection() {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const { successes } = getLandingContent(institution);
  if (successes.length === 0) return null;

  return (
    <Section id="success">
      <SectionHeading tag={t("lp.success.tag")} title={t("lp.success.title")} subtitle={t("lp.success.subtitle")} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {successes.map((s, i) => {
          const name = localized(s, "name");
          const result = localized(s, "result");
          return (
            <div
              key={i}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-muted">
                {s.photo_url ? (
                  <img src={s.photo_url} alt={name} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-gold">
                    <Star className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-foreground">{name}</p>
                {result && (
                  <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    <Award className="h-4 w-4" /> {result}
                  </p>
                )}
                {s.year && <p className="mt-0.5 text-xs text-muted-foreground">{s.year}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
