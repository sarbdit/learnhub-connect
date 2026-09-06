import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import type { DepartmentRow, TeacherRow } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextField, SelectField, TextAreaField } from "@/components/admin/fields";

export function DepartmentDialog({
  open,
  onOpenChange,
  record,
  teachers,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: DepartmentRow | null;
  teachers: TeacherRow[];
  onSaved: () => void;
}) {
  const { t, lang } = useApp();
  const [name, setName] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [head, setHead] = useState("");
  const [note, setNote] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(record?.name ?? "");
    setNameBn(record?.name_bn ?? "");
    setHead(record?.head_teacher_id ?? "");
    setNote(record?.note ?? "");
    setSortOrder(String(record?.sort_order ?? 0));
  }, [open, record]);

  const save = async () => {
    if (!name.trim()) return toast.error(t("am.requiredName"));
    setBusy(true);
    const payload = {
      name: name.trim(),
      name_bn: nameBn || null,
      head_teacher_id: head || null,
      note: note || null,
      sort_order: Number(sortOrder) || 0,
    };
    const { error } = record
      ? await supabase.from("departments").update(payload).eq("id", record.id)
      : await supabase.from("departments").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  const teacherOptions = [
    { value: "", label: t("dep.noHead") },
    ...teachers.map((tc) => ({
      value: tc.id,
      label: (lang === "bn" ? tc.full_name_bn : tc.full_name) || tc.full_name,
    })),
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("dep.add")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <TextField label={t("am.name")} value={name} onChange={setName} />
          <TextField label={t("am.nameBn")} value={nameBn} onChange={setNameBn} />
          <SelectField
            label={t("dep.head")}
            value={head}
            onChange={setHead}
            options={teacherOptions}
            placeholder={t("dep.noHead")}
          />
          <TextAreaField label={t("dep.note")} value={note} onChange={setNote} />
          <TextField label={t("am.sortOrder")} type="number" value={sortOrder} onChange={setSortOrder} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("am.cancel")}
          </Button>
          <Button onClick={() => void save()} disabled={busy}>
            {busy ? t("am.saving") : t("am.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
