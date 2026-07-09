import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  School,
  GraduationCap,
  BookMarked,
  Users,
  Baby,
  Award,
  Check,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { completeSetup } from "@/lib/setup.functions";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/setup")({
  component: SetupWizard,
});

const types = [
  { value: "school", icon: School, key: "type.school" },
  { value: "college", icon: GraduationCap, key: "type.college" },
  { value: "madrasa", icon: BookMarked, key: "type.madrasa" },
  { value: "coaching", icon: Users, key: "type.coaching" },
  { value: "kindergarten", icon: Baby, key: "type.kindergarten" },
  { value: "academy", icon: Award, key: "type.academy" },
];

function SetupWizard() {
  const { t } = useApp();
  const { roles } = useAuth();
  const navigate = useNavigate();
  const runSetup = useServerFn(completeSetup);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    institution_type: "",
    name: "",
    name_bn: "",
    slogan: "",
    eiin: "",
    academic_year: new Date().getFullYear().toString(),
    hotline: "",
    whatsapp: "",
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const alreadyAdmin = roles.includes("super_admin");

  const submit = async () => {
    setSubmitting(true);
    try {
      await runSetup({
        data: {
          institution_type: form.institution_type,
          name: form.name,
          name_bn: form.name_bn || null,
          slogan: form.slogan || null,
          eiin: form.eiin || null,
          academic_year: form.academic_year || null,
          hotline: form.hotline || null,
          whatsapp: form.whatsapp || null,
          default_language: "bn",
        },
      });
      toast.success(t("setup.done"));
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("admform.error"));
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [t("setup.step1"), t("setup.step2"), t("setup.step3")];

  return (
    <div className="min-h-screen bg-muted/30 py-10">
      <div className="mx-auto max-w-2xl px-4">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-extrabold text-foreground">{t("setup.title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("setup.subtitle")}</p>
        </div>

        {alreadyAdmin && (
          <div className="mb-6 rounded-xl border border-success/40 bg-success/10 p-4 text-sm text-foreground">
            Setup is already complete.{" "}
            <button className="font-semibold text-primary hover:underline" onClick={() => navigate({ to: "/dashboard" })}>
              Go to dashboard
            </button>
          </div>
        )}

        {/* stepper */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {steps.map((label, i) => {
            const n = i + 1;
            const done = step > n;
            const active = step === n;
            return (
              <div key={label} className="flex items-center gap-2">
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full text-sm font-bold transition-colors",
                    active && "bg-primary text-primary-foreground",
                    done && "bg-success text-success-foreground",
                    !active && !done && "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : n}
                </span>
                {i < steps.length - 1 && <span className="h-px w-8 bg-border" />}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
          {step === 1 && (
            <div>
              <p className="mb-5 font-semibold text-foreground">{t("setup.chooseType")}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {types.map((ty) => (
                  <button
                    key={ty.value}
                    type="button"
                    onClick={() => set("institution_type", ty.value)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-colors",
                      form.institution_type === ty.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40",
                    )}
                  >
                    <ty.icon className="h-7 w-7 text-primary" />
                    <span className="text-sm font-medium text-foreground">{t(ty.key)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="nm">{t("setup.instName")} *</Label>
                <Input id="nm" value={form.name} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="nmb">{t("setup.instNameBn")}</Label>
                <Input id="nmb" value={form.name_bn} onChange={(e) => set("name_bn", e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="sl">{t("setup.slogan")}</Label>
                <Input id="sl" value={form.slogan} onChange={(e) => set("slogan", e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="ei">{t("setup.eiin")}</Label>
                  <Input id="ei" value={form.eiin} onChange={(e) => set("eiin", e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="ay">{t("setup.academicYear")}</Label>
                  <Input id="ay" value={form.academic_year} onChange={(e) => set("academic_year", e.target.value)} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="ho">{t("contact.hotline")}</Label>
                  <Input id="ho" value={form.hotline} onChange={(e) => set("hotline", e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="wa">WhatsApp</Label>
                  <Input id="wa" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary/10 text-primary">
                <Check className="h-8 w-8" />
              </span>
              <p className="mt-4 font-semibold text-foreground">{form.name || t("setup.instName")}</p>
              <p className="mt-2 text-sm text-muted-foreground">{t("setup.adminNote")}</p>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
            >
              <ArrowLeft className="h-4 w-4" /> {t("common.back")}
            </Button>
            {step < 3 ? (
              <Button
                variant="hero"
                onClick={() => setStep((s) => s + 1)}
                disabled={(step === 1 && !form.institution_type) || (step === 2 && !form.name)}
              >
                {t("common.next")} <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="hero" onClick={submit} disabled={submitting || alreadyAdmin}>
                {submitting ? t("common.loading") : t("setup.complete")}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
