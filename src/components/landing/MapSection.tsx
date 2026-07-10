import { useApp, useLocalized } from "@/lib/app-settings";
import { Section, SectionHeading } from "@/components/landing/Section";

export function MapSection() {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const url = institution?.map_embed_url;
  if (!url) return null;

  const address = localized(institution, "address");

  return (
    <Section id="map" className="bg-muted/40">
      <SectionHeading tag={t("lp.map.tag")} title={t("lp.map.title")} subtitle={address || t("lp.map.subtitle")} />
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <iframe
          src={url}
          title={t("lp.map.title")}
          className="h-[400px] w-full"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </Section>
  );
}
