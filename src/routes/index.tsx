import { createFileRoute } from "@tanstack/react-router";
import {
  GraduationCap,
  Users,
  Award,
  CalendarClock,
  BookOpen,
  ShieldCheck,
  Laptop,
  Sparkles,
  FlaskConical,
  Library,
  Bus,
  Trophy,
  MapPin,
  Phone,
  Mail,
  PhoneCall,
} from "lucide-react";
import heroCampus from "@/assets/hero-campus.jpg";
import { Button } from "@/components/ui/button";
import { useApp, useLocalized } from "@/lib/app-settings";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsapp";
import { AdmissionDialog } from "@/components/AdmissionForm";
import { NoticesSection } from "@/components/landing/NoticesSection";
import { TeachersSection } from "@/components/landing/TeachersSection";
import { SuccessSection } from "@/components/landing/SuccessSection";
import { GallerySection } from "@/components/landing/GallerySection";
import { CalendarSection } from "@/components/landing/CalendarSection";
import { MapSection } from "@/components/landing/MapSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { Section, SectionHeading } from "@/components/landing/Section";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <About />
        <WhyUs />
        <Courses />
        <Facilities />
        <TeachersSection />
        <SuccessSection />
        <GallerySection />
        <CalendarSection />
        <NoticesSection />
        <FaqSection />
        <MapSection />
        <Contact />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

function Hero() {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const name = localized(institution, "name") || t("app.name");
  const slogan = localized(institution, "slogan");
  const year = institution?.academic_year || new Date().getFullYear().toString();

  return (
    <section className="relative overflow-hidden">
      <img
        src={heroCampus}
        alt={name}
        width={1600}
        height={1008}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/85 to-primary/60" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-24 sm:py-32">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-4 py-1.5 text-sm font-semibold text-primary-foreground backdrop-blur">
          <Sparkles className="h-4 w-4" /> {t("hero.badge")} {year}
        </span>
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-primary-foreground sm:text-5xl md:text-6xl">
          {t("hero.title")}
        </h1>
        <p className="max-w-2xl text-lg text-primary-foreground/85">
          {slogan || t("hero.subtitle")}
        </p>
        <div className="flex flex-wrap gap-3">
          <AdmissionDialog>
            <Button variant="gold" size="xl">
              <GraduationCap className="h-5 w-5" /> {t("hero.ctaAdmission")}
            </Button>
          </AdmissionDialog>
          <Button variant="heroOutline" size="xl" asChild>
            <a href="#notices">
              <Award className="h-5 w-5" /> {t("hero.ctaResult")}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const { t } = useApp();
  const stats = [
    { icon: Users, value: "1,200+", label: t("hero.stat.students") },
    { icon: GraduationCap, value: "60+", label: t("hero.stat.teachers") },
    { icon: Trophy, value: "98%", label: t("hero.stat.passRate") },
    { icon: CalendarClock, value: "25+", label: t("hero.stat.years") },
  ];
  return (
    <div className="mx-auto -mt-12 max-w-5xl px-4">
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-6 shadow-elegant sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col items-center gap-1 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-primary text-primary-foreground">
              <s.icon className="h-6 w-6" />
            </span>
            <span className="mt-2 text-2xl font-extrabold text-foreground">{s.value}</span>
            <span className="text-xs text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function About() {
  const { t } = useApp();
  return (
    <Section id="about">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading tag={t("about.tag")} title={t("about.title")} center={false} />
          <p className="text-muted-foreground leading-relaxed">{t("about.body")}</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[BookOpen, ShieldCheck, Laptop, Award].map((Icon, i) => (
            <div
              key={i}
              className="rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <Icon className="h-8 w-8 text-primary" />
              <p className="mt-3 font-semibold text-foreground">{t(`why.${i + 1}.title`)}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t(`why.${i + 1}.body`)}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function WhyUs() {
  const { t } = useApp();
  const items = [
    { icon: Users, n: 1 },
    { icon: BookOpen, n: 2 },
    { icon: Laptop, n: 3 },
    { icon: ShieldCheck, n: 4 },
  ];
  return (
    <Section className="bg-muted/40">
      <SectionHeading tag={t("why.tag")} title={t("why.title")} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, n }) => (
          <div
            key={n}
            className="group rounded-2xl border border-border bg-card p-6 text-center shadow-card transition-transform hover:-translate-y-1"
          >
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground transition-transform group-hover:scale-110">
              <Icon className="h-7 w-7" />
            </span>
            <p className="mt-4 font-bold text-foreground">{t(`why.${n}.title`)}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t(`why.${n}.body`)}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Courses() {
  const { t } = useApp();
  const courses = [
    { icon: Sparkles, name: t("type.kindergarten"), desc: "Play · Nursery · KG" },
    { icon: BookOpen, name: t("type.school"), desc: "Class 1 – 10" },
    { icon: GraduationCap, name: t("type.college"), desc: "Science · Arts · Commerce" },
    { icon: Library, name: t("type.madrasa"), desc: "Dakhil · Alim" },
    { icon: FlaskConical, name: t("type.coaching"), desc: "SSC · HSC · Admission" },
    { icon: Award, name: t("type.academy"), desc: "Skill & Vocational" },
  ];
  return (
    <Section id="courses">
      <SectionHeading tag={t("courses.tag")} title={t("courses.title")} subtitle={t("courses.subtitle")} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <div
            key={c.name}
            className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-card transition-colors hover:border-primary/50"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <c.icon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-bold text-foreground">{c.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Facilities() {
  const { t } = useApp();
  const items = [
    { icon: Library, label: "Library" },
    { icon: FlaskConical, label: "Science Lab" },
    { icon: Laptop, label: "Computer Lab" },
    { icon: Bus, label: "Transport" },
    { icon: Trophy, label: "Sports" },
    { icon: ShieldCheck, label: "CCTV Security" },
  ];
  return (
    <Section id="facilities" className="bg-primary text-primary-foreground">
      <div className="mb-10 text-center">
        <span className="inline-block rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
          {t("facilities.tag")}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl md:text-4xl">
          {t("facilities.title")}
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((f) => (
          <div
            key={f.label}
            className="flex flex-col items-center gap-3 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-6 text-center transition-colors hover:bg-primary-foreground/10"
          >
            <f.icon className="h-8 w-8" />
            <span className="text-sm font-semibold">{f.label}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Contact() {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const address = localized(institution, "address") || "Dhaka, Bangladesh";
  const phone = institution?.phone || "+880 1612-418485";
  const hotline = institution?.hotline || "16xxx";
  const email = institution?.email || "info@smartedu.com";

  const rows = [
    { icon: MapPin, label: t("contact.address"), value: address },
    { icon: Phone, label: t("contact.phone"), value: phone },
    { icon: PhoneCall, label: t("contact.hotline"), value: hotline },
    { icon: Mail, label: t("contact.email"), value: email },
  ];

  return (
    <Section id="contact" className="bg-muted/40">
      <SectionHeading tag={t("contact.tag")} title={t("contact.title")} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid gap-4 sm:grid-cols-2">
          {rows.map((r) => (
            <div
              key={r.label}
              className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <r.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{r.label}</p>
                <p className="font-semibold text-foreground break-words">{r.value}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-start justify-center gap-4 rounded-2xl bg-gradient-primary p-8 text-primary-foreground shadow-elegant">
          <h3 className="text-2xl font-bold">{t("admissionOpen.title")}</h3>
          <p className="text-primary-foreground/85">{t("admissionOpen.subtitle")}</p>
          <AdmissionDialog>
            <Button variant="gold" size="lg">
              {t("admissionOpen.cta")}
            </Button>
          </AdmissionDialog>
        </div>
      </div>
    </Section>
  );
}
