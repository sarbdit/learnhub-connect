import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import type { ClassRow, SectionRow, SubjectRow } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextField, SelectField, SwitchField } from "@/components/admin/fields";

/* ---------------- Class ---------------- */
export function ClassDialog({
  open,
  onOpenChange,
  record,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: ClassRow | null;
  onSaved: () => void;
}) {
  const { t } = useApp();
  const [name, setName] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(record?.name ?? "");
    setNameBn(record?.name_bn ?? "");
    setSortOrder(String(record?.sort_order ?? 0));
  }, [open, record]);

  const save = async () => {
    if (!name.trim()) {
      toast.error(t("am.requiredName"));
      return;
    }
    setBusy(true);
    const payload = { name, name_bn: nameBn || null, sort_order: Number(sortOrder) || 0 };
    const { error } = record
      ? await supabase.from("classes").update(payload).eq("id", record.id)
      : await supabase.from("classes").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("am.addClass")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <TextField label={t("am.name")} value={name} onChange={setName} />
          <TextField label={t("am.nameBn")} value={nameBn} onChange={setNameBn} />
          <TextField label={t("am.sortOrder")} type="number" value={sortOrder} onChange={setSortOrder} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("am.cancel")}</Button>
          <Button onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("am.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Section ---------------- */
export function SectionDialog({
  open,
  onOpenChange,
  record,
  classes,
  defaultClassId,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: SectionRow | null;
  classes: ClassRow[];
  defaultClassId?: string;
  onSaved: () => void;
}) {
  const { t, lang } = useApp();
  const [classId, setClassId] = useState("");
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [room, setRoom] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setClassId(record?.class_id ?? defaultClassId ?? "");
    setName(record?.name ?? "");
    setCapacity(record?.capacity != null ? String(record.capacity) : "");
    setRoom(record?.room ?? "");
  }, [open, record, defaultClassId]);

  const classOptions = classes.map((c) => ({
    value: c.id,
    label: (lang === "bn" ? c.name_bn : c.name) || c.name,
  }));

  const save = async () => {
    if (!name.trim() || !classId) {
      toast.error(t("am.requiredName"));
      return;
    }
    setBusy(true);
    const payload = {
      class_id: classId,
      name,
      capacity: capacity ? Number(capacity) : null,
      room: room || null,
    };
    const { error } = record
      ? await supabase.from("sections").update(payload).eq("id", record.id)
      : await supabase.from("sections").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("am.addSection")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <SelectField label={t("am.class")} value={classId} onChange={setClassId} options={classOptions} placeholder={t("am.selectClass")} />
          <TextField label={t("am.name")} value={name} onChange={setName} />
          <TextField label={t("am.capacity")} type="number" value={capacity} onChange={setCapacity} />
          <TextField label={t("am.room")} value={room} onChange={setRoom} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("am.cancel")}</Button>
          <Button onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("am.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Subject ---------------- */
export function SubjectDialog({
  open,
  onOpenChange,
  record,
  classes,
  defaultClassId,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: SubjectRow | null;
  classes: ClassRow[];
  defaultClassId?: string;
  onSaved: () => void;
}) {
  const { t, lang } = useApp();
  const [classId, setClassId] = useState("");
  const [name, setName] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [code, setCode] = useState("");
  const [fullMarks, setFullMarks] = useState("100");
  const [passMarks, setPassMarks] = useState("33");
  const [isOptional, setIsOptional] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setClassId(record?.class_id ?? defaultClassId ?? "");
    setName(record?.name ?? "");
    setNameBn(record?.name_bn ?? "");
    setCode(record?.code ?? "");
    setFullMarks(String(record?.full_marks ?? 100));
    setPassMarks(String(record?.pass_marks ?? 33));
    setIsOptional(record?.is_optional ?? false);
  }, [open, record, defaultClassId]);

  const classOptions = classes.map((c) => ({
    value: c.id,
    label: (lang === "bn" ? c.name_bn : c.name) || c.name,
  }));

  const save = async () => {
    if (!name.trim()) {
      toast.error(t("am.requiredName"));
      return;
    }
    setBusy(true);
    const payload = {
      class_id: classId || null,
      name,
      name_bn: nameBn || null,
      code: code || null,
      full_marks: Number(fullMarks) || 100,
      pass_marks: Number(passMarks) || 33,
      is_optional: isOptional,
    };
    const { error } = record
      ? await supabase.from("subjects").update(payload).eq("id", record.id)
      : await supabase.from("subjects").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("am.addSubject")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField label={t("am.class")} value={classId} onChange={setClassId} options={classOptions} placeholder={t("am.selectClass")} className="sm:col-span-2" />
          <TextField label={t("am.name")} value={name} onChange={setName} />
          <TextField label={t("am.nameBn")} value={nameBn} onChange={setNameBn} />
          <TextField label={t("am.code")} value={code} onChange={setCode} />
          <div />
          <TextField label={t("am.fullMarks")} type="number" value={fullMarks} onChange={setFullMarks} />
          <TextField label={t("am.passMarks")} type="number" value={passMarks} onChange={setPassMarks} />
          <SwitchField label={t("am.optional")} checked={isOptional} onChange={setIsOptional} className="sm:col-span-2" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("am.cancel")}</Button>
          <Button onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("am.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
