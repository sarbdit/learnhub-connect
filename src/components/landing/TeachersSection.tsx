import { UserCog } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { getLandingContent } from "@/lib/landing-content";
import { Section, SectionHeading } from "@/components/landing/Section";

export function TeachersSection() {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const { teachers } = getLandingContent(institution);
  if (teachers.length === 0) return null;

  return (
    <Section id="teachers" className="bg-muted/40">
      <SectionHeading tag={t("lp.teachers.tag")} title={t("lp.teachers.title")} subtitle={t("lp.teachers.subtitle")} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {teachers.map((teacher, i) => {
          const name = localized(teacher, "name");
          const role = localized(teacher, "role");
          return (
            <div
              key={i}
              className="group overflow-hidden rounded-2xl border border-border bg-card text-center shadow-card transition-transform hover:-translate-y-1"
            >
              <div className="aspect-square w-full overflow-hidden bg-muted">
                {teacher.photo_url ? (
                  <img
                    src={teacher.photo_url}
                    alt={name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-primary/40">
                    <UserCog className="h-16 w-16" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="font-bold text-foreground">{name}</p>
                {role && <p className="mt-1 text-sm text-muted-foreground">{role}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
