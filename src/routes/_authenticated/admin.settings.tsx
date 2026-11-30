import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/admin/AdminShell";
import { TextField, SelectField, TextAreaField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { DataBackup } from "@/components/admin/DataBackup";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsPage,
});

type Form = {
  name: string;
  name_bn: string;
  slogan: string;
  slogan_bn: string;
  logo_url: string;
  eiin: string;
  academic_year: string;
  default_language: string;
  address: string;
  address_bn: string;
  phone: string;
  hotline: string;
  whatsapp: string;
  email: string;
  website: string;
  map_embed_url: string;
};

function SettingsPage() {
  const { t, institution, institutionLoading } = useApp();
  const { canManage } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!institution) return;
    setForm({
      name: institution.name ?? "",
      name_bn: institution.name_bn ?? "",
      slogan: institution.slogan ?? "",
      slogan_bn: institution.slogan_bn ?? "",
      logo_url: institution.logo_url ?? "",
      eiin: institution.eiin ?? "",
      academic_year: institution.academic_year ?? "",
      default_language: institution.default_language ?? "bn",
      address: institution.address ?? "",
      address_bn: institution.address_bn ?? "",
      phone: institution.phone ?? "",
      hotline: institution.hotline ?? "",
      whatsapp: institution.whatsapp ?? "",
      email: institution.email ?? "",
      website: institution.website ?? "",
      map_embed_url: institution.map_embed_url ?? "",
    });
  }, [institution]);

  const set = (k: keyof Form, v: string) => setForm((p) => (p ? { ...p, [k]: v } : p));

  const handleSave = async () => {
    if (!form || !institution) return;
    setBusy(true);
    const payload = {
      name: form.name,
      name_bn: form.name_bn || null,
      slogan: form.slogan || null,
      slogan_bn: form.slogan_bn || null,
      logo_url: form.logo_url || null,
      eiin: form.eiin || null,
      academic_year: form.academic_year || null,
      default_language: form.default_language || "bn",
      address: form.address || null,
      address_bn: form.address_bn || null,
      phone: form.phone || null,
      hotline: form.hotline || null,
      whatsapp: form.whatsapp || null,
      email: form.email || null,
      website: form.website || null,
      map_embed_url: form.map_embed_url || null,
    };
    const { error } = await supabase
      .from("institution_settings")
      .update(payload)
      .eq("id", institution.id);
    setBusy(false);
    if (error) {
      toast.error(t("st.error"), { description: error.message });
      return;
    }
    await qc.invalidateQueries({ queryKey: ["institution"] });
    toast.success(t("st.saved"));
  };

  if (institutionLoading) {
    return <div className="py-16 text-center text-muted-foreground">{t("common.loading")}</div>;
  }

  if (!institution || !form) {
    return (
      <div>
        <PageHeader title={t("st.title")} description={t("st.desc")} />
        <div className="rounded-2xl border border-border bg-card py-12 text-center text-muted-foreground shadow-card">
          {t("st.noInstitution")}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("st.title")}
        description={t("st.desc")}
        action={
          canManage ? (
            <Button onClick={() => void handleSave()} disabled={busy}>
              {busy ? t("st.saving") : t("st.save")}
            </Button>
          ) : undefined
        }
      />

      <div className="space-y-6">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4 text-lg font-bold text-foreground">{t("st.institution")}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label={t("st.name")} value={form.name} onChange={(v) => set("name", v)} />
            <TextField label={t("st.nameBn")} value={form.name_bn} onChange={(v) => set("name_bn", v)} />
            <TextField label={t("st.slogan")} value={form.slogan} onChange={(v) => set("slogan", v)} />
            <TextField label={t("st.sloganBn")} value={form.slogan_bn} onChange={(v) => set("slogan_bn", v)} />
            <TextField label={t("st.logoUrl")} value={form.logo_url} onChange={(v) => set("logo_url", v)} />
            <TextField label={t("st.eiin")} value={form.eiin} onChange={(v) => set("eiin", v)} />
            <TextField label={t("st.academicYear")} value={form.academic_year} onChange={(v) => set("academic_year", v)} />
            <SelectField
              label={t("st.defaultLanguage")}
              value={form.default_language}
              onChange={(v) => set("default_language", v)}
              options={[
                { value: "bn", label: "বাংলা" },
                { value: "en", label: "English" },
              ]}
            />
            <TextAreaField label={t("st.address")} value={form.address} onChange={(v) => set("address", v)} className="sm:col-span-2" />
            <TextAreaField label={t("st.addressBn")} value={form.address_bn} onChange={(v) => set("address_bn", v)} className="sm:col-span-2" />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4 text-lg font-bold text-foreground">{t("st.contact")}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label={t("st.phone")} value={form.phone} onChange={(v) => set("phone", v)} />
            <TextField label={t("st.hotline")} value={form.hotline} onChange={(v) => set("hotline", v)} />
            <TextField label={t("st.whatsapp")} value={form.whatsapp} onChange={(v) => set("whatsapp", v)} />
            <TextField label={t("st.email")} type="email" value={form.email} onChange={(v) => set("email", v)} />
            <TextField label={t("st.website")} value={form.website} onChange={(v) => set("website", v)} />
            <TextField label={t("st.mapUrl")} value={form.map_embed_url} onChange={(v) => set("map_embed_url", v)} className="sm:col-span-2" />
          </div>
        </section>

        {canManage && <DataBackup />}

        {canManage && (
          <div className="flex justify-end">
            <Button size="lg" onClick={() => void handleSave()} disabled={busy}>
              {busy ? t("st.saving") : t("st.save")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
