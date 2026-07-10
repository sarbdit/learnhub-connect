import { useApp, useLocalized } from "@/lib/app-settings";
import { getLandingContent } from "@/lib/landing-content";
import { Section, SectionHeading } from "@/components/landing/Section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function FaqSection() {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const { faqs } = getLandingContent(institution);
  if (faqs.length === 0) return null;

  return (
    <Section id="faq">
      <SectionHeading tag={t("lp.faq.tag")} title={t("lp.faq.title")} subtitle={t("lp.faq.subtitle")} />
      <div className="mx-auto max-w-3xl">
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              className="rounded-2xl border border-border bg-card px-5 shadow-card"
            >
              <AccordionTrigger className="text-left font-semibold text-foreground">
                {localized(f, "q")}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {localized(f, "a")}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  );
}
