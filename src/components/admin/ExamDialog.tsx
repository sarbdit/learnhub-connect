import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import type { ClassRow, ExamRow } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextField, SelectField, SwitchField } from "@/components/admin/fields";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  exam: ExamRow | null;
  classes: ClassRow[];
  onSaved: () => void;
}

type FormState = {
  name: string;
  name_bn: string;
  exam_type: string;
  academic_year: string;
  class_id: string;
  start_date: string;
  end_date: string;
  is_published: boolean;
};

const empty = (): FormState => ({
  name: "",
  name_bn: "",
  exam_type: "term",
  academic_year: String(new Date().getFullYear()),
  class_id: "",
  start_date: "",
  end_date: "",
  is_published: false,
});

export function ExamDialog({ open, onOpenChange, exam, classes, onSaved }: Props) {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const [form, setForm] = useState<FormState>(empty());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      exam
        ? {
            name: exam.name ?? "",
            name_bn: exam.name_bn ?? "",
            exam_type: exam.exam_type ?? "term",
            academic_year: exam.academic_year ?? String(new Date().getFullYear()),
            class_id: exam.class_id ?? "",
            start_date: exam.start_date ?? "",
            end_date: exam.end_date ?? "",
            is_published: exam.is_published ?? false,
          }
        : empty(),
    );
  }, [open, exam]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error(t("am.error"), { description: t("ex.name") });
      return;
    }
    setBusy(true);
    const payload = {
      name: form.name,
      name_bn: form.name_bn || null,
      exam_type: form.exam_type,
      academic_year: form.academic_year || null,
      class_id: form.class_id || null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      is_published: form.is_published,
      created_by: exam ? undefined : user?.id ?? null,
    };
    const { error } = exam
      ? await supabase.from("exams").update(payload).eq("id", exam.id)
      : await supabase.from("exams").insert(payload);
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
          <DialogTitle>{exam ? t("ex.editExam") : t("ex.addExam")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label={t("ex.name")} value={form.name} onChange={(v) => set("name", v)} />
          <TextField label={`${t("ex.name")} (বাংলা)`} value={form.name_bn} onChange={(v) => set("name_bn", v)} />
          <SelectField
            label={t("ex.examType")}
            value={form.exam_type}
            onChange={(v) => set("exam_type", v)}
            options={[
              { value: "term", label: t("ex.term") },
              { value: "midterm", label: t("ex.midterm") },
              { value: "final", label: t("ex.final") },
              { value: "test", label: t("ex.test") },
              { value: "model", label: t("ex.model") },
            ]}
          />
          <TextField label={t("ex.year")} value={form.academic_year} onChange={(v) => set("academic_year", v)} />
          <SelectField
            label={t("am.class")}
            value={form.class_id}
            onChange={(v) => set("class_id", v)}
            options={[
              { value: "", label: t("ex.allClasses") },
              ...classes.map((c) => ({ value: c.id, label: (lang === "bn" ? c.name_bn : c.name) || c.name })),
            ]}
            placeholder={t("ex.allClasses")}
          />
          <div />
          <TextField label={t("ex.startDate")} type="date" value={form.start_date} onChange={(v) => set("start_date", v)} />
          <TextField label={t("ex.endDate")} type="date" value={form.end_date} onChange={(v) => set("end_date", v)} />
          <SwitchField
            label={t("ex.published")}
            checked={form.is_published}
            onChange={(v) => set("is_published", v)}
            className="sm:col-span-2"
          />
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
