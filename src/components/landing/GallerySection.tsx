import { useApp, useLocalized } from "@/lib/app-settings";
import { getLandingContent } from "@/lib/landing-content";
import { Section, SectionHeading } from "@/components/landing/Section";

export function GallerySection() {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const { gallery } = getLandingContent(institution);
  if (gallery.length === 0) return null;

  return (
    <Section id="gallery" className="bg-muted/40">
      <SectionHeading tag={t("lp.gallery.tag")} title={t("lp.gallery.title")} subtitle={t("lp.gallery.subtitle")} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {gallery.map((g, i) => {
          const caption = localized(g, "caption");
          return (
            <figure
              key={i}
              className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-card shadow-card"
            >
              <img
                src={g.url}
                alt={caption || `gallery-${i + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {caption && (
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/80 to-transparent p-2 text-xs font-medium text-background opacity-0 transition-opacity group-hover:opacity-100">
                  {caption}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </Section>
  );
}
