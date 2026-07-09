import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import type { NoticeRow } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextField, TextAreaField, SelectField, SwitchField } from "@/components/admin/fields";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  notice: NoticeRow | null;
  onSaved: () => void;
}

type FormState = {
  title: string;
  title_bn: string;
  content: string;
  content_bn: string;
  category: string;
  publish_date: string;
  is_published: boolean;
  is_pinned: boolean;
};

const empty = (): FormState => ({
  title: "",
  title_bn: "",
  content: "",
  content_bn: "",
  category: "general",
  publish_date: new Date().toISOString().slice(0, 10),
  is_published: true,
  is_pinned: false,
});

export function NoticeDialog({ open, onOpenChange, notice, onSaved }: Props) {
  const { t } = useApp();
  const { user } = useAuth();
  const [form, setForm] = useState<FormState>(empty());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      notice
        ? {
            title: notice.title ?? "",
            title_bn: notice.title_bn ?? "",
            content: notice.content ?? "",
            content_bn: notice.content_bn ?? "",
            category: notice.category ?? "general",
            publish_date: notice.publish_date ?? new Date().toISOString().slice(0, 10),
            is_published: notice.is_published ?? true,
            is_pinned: notice.is_pinned ?? false,
          }
        : empty(),
    );
  }, [open, notice]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error(t("am.error"), { description: t("nm.noticeTitle") });
      return;
    }
    setBusy(true);
    const payload = {
      title: form.title,
      title_bn: form.title_bn || null,
      content: form.content || null,
      content_bn: form.content_bn || null,
      category: form.category || null,
      publish_date: form.publish_date || new Date().toISOString().slice(0, 10),
      is_published: form.is_published,
      is_pinned: form.is_pinned,
      created_by: notice ? undefined : user?.id ?? null,
    };
    const { error } = notice
      ? await supabase.from("notices").update(payload).eq("id", notice.id)
      : await supabase.from("notices").insert(payload);
    setBusy(false);
    if (error) {
      toast.error(t("am.error"), { description: error.message });
      return;
    }
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{notice ? t("nm.editNotice") : t("nm.addNotice")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label={t("nm.noticeTitle")} value={form.title} onChange={(v) => set("title", v)} />
          <TextField label={t("nm.noticeTitleBn")} value={form.title_bn} onChange={(v) => set("title_bn", v)} />
          <TextAreaField label={t("nm.content")} value={form.content} onChange={(v) => set("content", v)} className="sm:col-span-2" />
          <TextAreaField label={t("nm.contentBn")} value={form.content_bn} onChange={(v) => set("content_bn", v)} className="sm:col-span-2" />
          <SelectField
            label={t("nm.category")}
            value={form.category}
            onChange={(v) => set("category", v)}
            options={[
              { value: "general", label: "General" },
              { value: "admission", label: "Admission" },
              { value: "exam", label: "Exam" },
              { value: "result", label: "Result" },
              { value: "event", label: "Event" },
              { value: "holiday", label: "Holiday" },
            ]}
          />
          <TextField label={t("nm.publishDate")} type="date" value={form.publish_date} onChange={(v) => set("publish_date", v)} />
          <SwitchField label={t("nm.published")} checked={form.is_published} onChange={(v) => set("is_published", v)} />
          <SwitchField label={t("nm.pinned")} checked={form.is_pinned} onChange={(v) => set("is_pinned", v)} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("am.cancel")}
          </Button>
          <Button onClick={() => void handleSave()} disabled={busy}>
            {busy ? t("am.saving") : t("am.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
