import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import type { ClassRow, GroupRow, SectionRow, ShiftRow, StudentRow } from "@/lib/admin-data";
import { useGroups, useShifts } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextField, SelectField, TextAreaField } from "@/components/admin/fields";
import { PhotoUploadField } from "@/components/admin/PhotoUploadField";
import { StudentDocuments } from "@/components/admin/StudentDocuments";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  student: StudentRow | null;
  classes: ClassRow[];
  sections: SectionRow[];
  onSaved: () => void;
  /** Prefill values for a brand-new student (e.g. converting an admission). */
  initial?: Partial<FormState>;
}

type FormState = {
  student_code: string;
  roll: string;
  full_name: string;
  full_name_bn: string;
  gender: string;
  date_of_birth: string;
  blood_group: string;
  religion: string;
  class_id: string;
  section_id: string;
  group_id: string;
  shift_id: string;
  admission_date: string;
  phone: string;
  email: string;
  address: string;
  guardian_name: string;
  guardian_phone: string;
  guardian_relation: string;
  status: string;
  photo_url: string;
};

const empty = (): FormState => ({
  student_code: "",
  roll: "",
  full_name: "",
  full_name_bn: "",
  gender: "",
  date_of_birth: "",
  blood_group: "",
  religion: "",
  class_id: "",
  section_id: "",
  group_id: "",
  shift_id: "",
  admission_date: new Date().toISOString().slice(0, 10),
  phone: "",
  email: "",
  address: "",
  guardian_name: "",
  guardian_phone: "",
  guardian_relation: "",
  status: "active",
  photo_url: "",
});

export function StudentDialog({ open, onOpenChange, student, classes, sections, onSaved, initial }: Props) {
  const { t, lang } = useApp();
  const [form, setForm] = useState<FormState>(empty());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (student) {
      setForm({
        student_code: student.student_code ?? "",
        roll: student.roll ?? "",
        full_name: student.full_name ?? "",
        full_name_bn: student.full_name_bn ?? "",
        gender: student.gender ?? "",
        date_of_birth: student.date_of_birth ?? "",
        blood_group: student.blood_group ?? "",
        religion: student.religion ?? "",
        class_id: student.class_id ?? "",
        section_id: student.section_id ?? "",
        group_id: student.group_id ?? "",
        shift_id: student.shift_id ?? "",
        admission_date: student.admission_date ?? new Date().toISOString().slice(0, 10),
        phone: student.phone ?? "",
        email: student.email ?? "",
        address: student.address ?? "",
        guardian_name: student.guardian_name ?? "",
        guardian_phone: student.guardian_phone ?? "",
        guardian_relation: student.guardian_relation ?? "",
        status: student.status ?? "active",
        photo_url: student.photo_url ?? "",
      });
    } else {
      setForm({ ...empty(), ...initial });
    }
  }, [open, student, initial]);

  const set = (k: keyof FormState, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const { data: groups = [] } = useGroups();
  const { data: shifts = [] } = useShifts();

  const classOptions = classes.map((c) => ({
    value: c.id,
    label: (lang === "bn" ? c.name_bn : c.name) || c.name,
  }));
  const sectionOptions = useMemo(
    () =>
      sections
        .filter((s) => s.class_id === form.class_id)
        .map((s) => ({ value: s.id, label: s.name })),
    [sections, form.class_id],
  );
  const groupOptions = groups.map((g) => ({
    value: g.id,
    label: (lang === "bn" ? g.name_bn : g.name) || g.name,
  }));
  const shiftOptions = shifts.map((s) => ({
    value: s.id,
    label: (lang === "bn" ? s.name_bn : s.name) || s.name,
  }));

  const handleSave = async () => {
    if (!form.full_name.trim()) {
      toast.error(t("am.requiredName"));
      return;
    }
    setBusy(true);
    const payload = {
      student_code: form.student_code || null,
      roll: form.roll || null,
      full_name: form.full_name,
      full_name_bn: form.full_name_bn || null,
      gender: form.gender || null,
      date_of_birth: form.date_of_birth || null,
      blood_group: form.blood_group || null,
      religion: form.religion || null,
      class_id: form.class_id || null,
      section_id: form.section_id || null,
      group_id: form.group_id || null,
      shift_id: form.shift_id || null,
      admission_date: form.admission_date || new Date().toISOString().slice(0, 10),
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      guardian_name: form.guardian_name || null,
      guardian_phone: form.guardian_phone || null,
      guardian_relation: form.guardian_relation || null,
      status: form.status,
      photo_url: form.photo_url || null,
    };
    const { error } = student
      ? await supabase.from("students").update(payload).eq("id", student.id)
      : await supabase.from("students").insert(payload);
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
          <DialogTitle>{student ? t("am.editStudent") : t("am.addStudent")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <PhotoUploadField
            label={t("up.photo")}
            value={form.photo_url}
            folder={`students/${student?.id ?? "new"}`}
            onChange={(v) => set("photo_url", v)}
            className="sm:col-span-2"
          />
          <TextField label={t("am.name")} value={form.full_name} onChange={(v) => set("full_name", v)} />
          <TextField label={t("am.nameBn")} value={form.full_name_bn} onChange={(v) => set("full_name_bn", v)} />
          <TextField label={t("am.studentCode")} value={form.student_code} onChange={(v) => set("student_code", v)} />
          <TextField label={t("am.roll")} value={form.roll} onChange={(v) => set("roll", v)} />
          <SelectField
            label={t("am.class")}
            value={form.class_id}
            onChange={(v) => setForm((p) => ({ ...p, class_id: v, section_id: "" }))}
            options={classOptions}
            placeholder={t("am.selectClass")}
          />
          <SelectField
            label={t("am.section")}
            value={form.section_id}
            onChange={(v) => set("section_id", v)}
            options={sectionOptions}
            placeholder={t("am.selectSection")}
          />
          <SelectField
            label={t("ac.group")}
            value={form.group_id}
            onChange={(v) => set("group_id", v)}
            options={groupOptions}
            placeholder={t("ac.selectGroup")}
          />
          <SelectField
            label={t("ac.shift")}
            value={form.shift_id}
            onChange={(v) => set("shift_id", v)}
            options={shiftOptions}
            placeholder={t("ac.selectShift")}
          />

          <SelectField
            label={t("am.gender")}
            value={form.gender}
            onChange={(v) => set("gender", v)}
            options={[
              { value: "male", label: t("am.male") },
              { value: "female", label: t("am.female") },
              { value: "other", label: t("am.other") },
            ]}
          />
          <TextField label={t("am.dob")} type="date" value={form.date_of_birth} onChange={(v) => set("date_of_birth", v)} />
          <TextField label={t("am.bloodGroup")} value={form.blood_group} onChange={(v) => set("blood_group", v)} />
          <TextField label={t("am.religion")} value={form.religion} onChange={(v) => set("religion", v)} />
          <TextField label={t("am.admissionDate")} type="date" value={form.admission_date} onChange={(v) => set("admission_date", v)} />
          <SelectField
            label={t("am.status")}
            value={form.status}
            onChange={(v) => set("status", v)}
            options={[
              { value: "active", label: t("am.active") },
              { value: "inactive", label: t("am.inactive") },
            ]}
          />
          <TextField label={t("am.phone")} value={form.phone} onChange={(v) => set("phone", v)} />
          <TextField label={t("am.email")} type="email" value={form.email} onChange={(v) => set("email", v)} />
          <TextField label={t("am.guardianName")} value={form.guardian_name} onChange={(v) => set("guardian_name", v)} />
          <TextField label={t("am.guardianPhone")} value={form.guardian_phone} onChange={(v) => set("guardian_phone", v)} />
          <TextField label={t("am.guardianRelation")} value={form.guardian_relation} onChange={(v) => set("guardian_relation", v)} />
          <TextAreaField label={t("am.address")} value={form.address} onChange={(v) => set("address", v)} className="sm:col-span-2" />
        </div>
        {student ? (
          <StudentDocuments studentId={student.id} />
        ) : (
          <p className="text-xs text-muted-foreground">{t("up.saveFirst")}</p>
        )}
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
