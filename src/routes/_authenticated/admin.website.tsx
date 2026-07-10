import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ImageIcon,
  Upload,
  Loader2,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { getLandingContent, type LandingContent } from "@/lib/landing-content";
import { uploadWebsiteImage } from "@/lib/uploads";
import { PageHeader } from "@/components/admin/AdminShell";
import { TextField, TextAreaField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin/website")({
  component: WebsitePage,
});

type Row = Record<string, string>;

type FieldDef = {
  key: string;
  label: string;
  area?: boolean;
  full?: boolean;
  image?: boolean;
};

function ImageField({
  label,
  value,
  folder,
  onChange,
  className,
}: {
  label: string;
  value: string;
  folder: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  const { t } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("wc.img.invalid"));
      return;
    }
    setBusy(true);
    try {
      const { url } = await uploadWebsiteImage(folder, file);
      onChange(url);
      toast.success(t("wc.img.uploaded"));
    } catch (err) {
      toast.error(t("st.error"), {
        description: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      <div className="flex items-start gap-3">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
          {value ? (
            <>
              <img src={value} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange("")}
                className="absolute right-0.5 top-0.5 grid h-5 w-5 place-items-center rounded-full bg-background/90 text-destructive shadow-sm"
                aria-label={t("wc.img.remove")}
              >
                <X className="h-3 w-3" />
              </button>
            </>
          ) : (
            <span className="grid h-full w-full place-items-center text-muted-foreground">
              <ImageIcon className="h-6 w-6" />
            </span>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {busy ? t("wc.img.uploading") : t("wc.img.upload")}
          </Button>
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t("wc.img.urlPlaceholder")}
            className="w-full rounded-lg border border-input bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
    </div>
  );
}

function ArrayEditor({
  items,
  onChange,
  fields,
  addLabel,
  emptyLabel,
  previewKey,
  folder,
}: {
  items: Row[];
  onChange: (next: Row[]) => void;
  fields: FieldDef[];
  addLabel: string;
  emptyLabel: string;
  previewKey?: string;
  folder: string;
}) {
  const setItem = (idx: number, key: string, value: string) =>
    onChange(items.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));
  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };
  const add = () => onChange([...items, {}]);

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
          {emptyLabel}
        </p>
      )}
      {items.map((item, idx) => (
        <div key={idx} className="rounded-xl border border-border bg-muted/20 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {previewKey &&
                (item[previewKey] ? (
                  <img
                    src={item[previewKey]}
                    alt=""
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                ) : (
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <ImageIcon className="h-5 w-5" />
                  </span>
                ))}
              <span className="text-sm font-bold text-muted-foreground">#{idx + 1}</span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={() => move(idx, -1)} disabled={idx === 0}>
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => move(idx, 1)}
                disabled={idx === items.length - 1}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => remove(idx)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) =>
              f.image ? (
                <ImageField
                  key={f.key}
                  label={f.label}
                  value={item[f.key] ?? ""}
                  folder={folder}
                  onChange={(v) => setItem(idx, f.key, v)}
                  className={f.full ? "sm:col-span-2" : undefined}
                />
              ) : f.area ? (
                <TextAreaField
                  key={f.key}
                  label={f.label}
                  value={item[f.key] ?? ""}
                  onChange={(v) => setItem(idx, f.key, v)}
                  className={f.full ? "sm:col-span-2" : undefined}
                />
              ) : (
                <TextField
                  key={f.key}
                  label={f.label}
                  value={item[f.key] ?? ""}
                  onChange={(v) => setItem(idx, f.key, v)}
                  className={f.full ? "sm:col-span-2" : undefined}
                />
              ),
            )}
          </div>
        </div>
      ))}
      <Button variant="outline" onClick={add}>
        <Plus className="h-4 w-4" /> {addLabel}
      </Button>
    </div>
  );
}

function WebsitePage() {
  const { t, institution, institutionLoading } = useApp();
  const { canManage } = useAuth();
  const qc = useQueryClient();
  const [content, setContent] = useState<LandingContent | null>(null);
  const [mapUrl, setMapUrl] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!institution) return;
    setContent(getLandingContent(institution));
    setMapUrl(institution.map_embed_url ?? "");
  }, [institution]);

  const set = <K extends keyof LandingContent>(key: K, value: LandingContent[K]) =>
    setContent((p) => (p ? { ...p, [key]: value } : p));

  const handleSave = async () => {
    if (!content || !institution) return;
    setBusy(true);
    const { error } = await supabase
      .from("institution_settings")
      .update({
        landing_content: content as never,
        map_embed_url: mapUrl || null,
      })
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

  if (!institution || !content) {
    return (
      <div>
        <PageHeader title={t("wc.title")} description={t("wc.desc")} />
        <div className="rounded-2xl border border-border bg-card py-12 text-center text-muted-foreground shadow-card">
          {t("st.noInstitution")}
        </div>
      </div>
    );
  }

  const saveBtn = canManage ? (
    <Button onClick={() => void handleSave()} disabled={busy}>
      {busy ? t("st.saving") : t("st.save")}
    </Button>
  ) : undefined;

  return (
    <div>
      <PageHeader title={t("wc.title")} description={t("wc.desc")} action={saveBtn} />

      <Tabs defaultValue="teachers" className="space-y-6">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="teachers">{t("wc.tab.teachers")}</TabsTrigger>
          <TabsTrigger value="success">{t("wc.tab.success")}</TabsTrigger>
          <TabsTrigger value="gallery">{t("wc.tab.gallery")}</TabsTrigger>
          <TabsTrigger value="calendar">{t("wc.tab.calendar")}</TabsTrigger>
          <TabsTrigger value="faq">{t("wc.tab.faq")}</TabsTrigger>
          <TabsTrigger value="map">{t("wc.tab.map")}</TabsTrigger>
        </TabsList>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <TabsContent value="teachers" className="mt-0">
            <ArrayEditor
              items={content.teachers as unknown as Row[]}
              onChange={(v) => set("teachers", v as unknown as LandingContent["teachers"])}
              previewKey="photo_url"
              folder="teachers"
              addLabel={t("wc.add.teacher")}
              emptyLabel={t("wc.empty")}
              fields={[
                { key: "name", label: t("wc.f.name") },
                { key: "name_bn", label: t("wc.f.nameBn") },
                { key: "role", label: t("wc.f.role") },
                { key: "role_bn", label: t("wc.f.roleBn") },
                { key: "photo_url", label: t("wc.f.photo"), image: true, full: true },
              ]}
            />
          </TabsContent>

          <TabsContent value="success" className="mt-0">
            <ArrayEditor
              items={content.successes as unknown as Row[]}
              onChange={(v) => set("successes", v as unknown as LandingContent["successes"])}
              previewKey="photo_url"
              folder="success"
              addLabel={t("wc.add.success")}
              emptyLabel={t("wc.empty")}
              fields={[
                { key: "name", label: t("wc.f.name") },
                { key: "name_bn", label: t("wc.f.nameBn") },
                { key: "result", label: t("wc.f.result") },
                { key: "result_bn", label: t("wc.f.resultBn") },
                { key: "year", label: t("wc.f.year") },
                { key: "photo_url", label: t("wc.f.photo"), image: true },
              ]}
            />
          </TabsContent>

          <TabsContent value="gallery" className="mt-0">
            <ArrayEditor
              items={content.gallery as unknown as Row[]}
              onChange={(v) => set("gallery", v as unknown as LandingContent["gallery"])}
              previewKey="url"
              folder="gallery"
              addLabel={t("wc.add.gallery")}
              emptyLabel={t("wc.empty")}
              fields={[
                { key: "url", label: t("wc.f.imageUrl"), image: true, full: true },
                { key: "caption", label: t("wc.f.caption") },
                { key: "caption_bn", label: t("wc.f.captionBn") },
              ]}
            />
          </TabsContent>

          <TabsContent value="calendar" className="mt-0">
            <ArrayEditor
              items={content.calendar as unknown as Row[]}
              onChange={(v) => set("calendar", v as unknown as LandingContent["calendar"])}
              folder="calendar"
              addLabel={t("wc.add.calendar")}
              emptyLabel={t("wc.empty")}
              fields={[
                { key: "date", label: t("wc.f.date") },
                { key: "title", label: t("wc.f.eventTitle") },
                { key: "title_bn", label: t("wc.f.eventTitleBn"), full: true },
              ]}
            />
          </TabsContent>

          <TabsContent value="faq" className="mt-0">
            <ArrayEditor
              items={content.faqs as unknown as Row[]}
              onChange={(v) => set("faqs", v as unknown as LandingContent["faqs"])}
              folder="faq"
              addLabel={t("wc.add.faq")}
              emptyLabel={t("wc.empty")}
              fields={[
                { key: "q", label: t("wc.f.question"), full: true },
                { key: "q_bn", label: t("wc.f.questionBn"), full: true },
                { key: "a", label: t("wc.f.answer"), area: true, full: true },
                { key: "a_bn", label: t("wc.f.answerBn"), area: true, full: true },
              ]}
            />
          </TabsContent>

          <TabsContent value="map" className="mt-0 space-y-4">
            <p className="text-sm text-muted-foreground">{t("wc.map.help")}</p>
            <TextAreaField
              label={t("st.mapUrl")}
              value={mapUrl}
              onChange={setMapUrl}
            />
            {mapUrl && (
              <div className="overflow-hidden rounded-xl border border-border">
                <iframe
                  src={mapUrl}
                  title="map-preview"
                  className="h-64 w-full"
                  style={{ border: 0 }}
                  loading="lazy"
                />
              </div>
            )}
          </TabsContent>
        </div>
      </Tabs>

      {canManage && (
        <div className="mt-6 flex justify-end">
          <Button size="lg" onClick={() => void handleSave()} disabled={busy}>
            {busy ? t("st.saving") : t("st.save")}
          </Button>
        </div>
      )}
    </div>
  );
}
