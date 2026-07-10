import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import type { TeacherRow, StaffRow } from "@/lib/admin-data";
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

type Kind = "teacher" | "staff";
type Row = TeacherRow | StaffRow;

interface Props {
  kind: Kind;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: Row | null;
  onSaved: () => void;
}

type FormState = {
  employee_code: string;
  full_name: string;
  full_name_bn: string;
  designation: string;
  department: string;
  gender: string;
  qualification: string;
  blood_group: string;
  phone: string;
  email: string;
  address: string;
  join_date: string;
  status: string;
  photo_url: string;
};

const empty = (): FormState => ({
  employee_code: "",
  full_name: "",
  full_name_bn: "",
  designation: "",
  department: "",
  gender: "",
  qualification: "",
  blood_group: "",
  phone: "",
  email: "",
  address: "",
  join_date: new Date().toISOString().slice(0, 10),
  status: "active",
  photo_url: "",
});

export function EmployeeDialog({ kind, open, onOpenChange, record, onSaved }: Props) {
  const { t } = useApp();
  const [form, setForm] = useState<FormState>(empty());
  const [busy, setBusy] = useState(false);
  const isTeacher = kind === "teacher";

  useEffect(() => {
    if (!open) return;
    if (record) {
      const r = record as TeacherRow;
      setForm({
        employee_code: r.employee_code ?? "",
        full_name: r.full_name ?? "",
        full_name_bn: r.full_name_bn ?? "",
        designation: r.designation ?? "",
        department: r.department ?? "",
        gender: r.gender ?? "",
        qualification: r.qualification ?? "",
        blood_group: r.blood_group ?? "",
        phone: r.phone ?? "",
        email: r.email ?? "",
        address: r.address ?? "",
        join_date: r.join_date ?? new Date().toISOString().slice(0, 10),
        status: r.status ?? "active",
        photo_url: r.photo_url ?? "",
      });
    } else {
      setForm(empty());
    }
  }, [open, record]);

  const set = (k: keyof FormState, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.full_name.trim()) {
      toast.error(t("am.requiredName"));
      return;
    }
    setBusy(true);
    const base = {
      employee_code: form.employee_code || null,
      full_name: form.full_name,
      full_name_bn: form.full_name_bn || null,
      designation: form.designation || null,
      department: form.department || null,
      gender: form.gender || null,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      join_date: form.join_date || new Date().toISOString().slice(0, 10),
      status: form.status,
      photo_url: form.photo_url || null,
    };
    const payload = isTeacher
      ? { ...base, qualification: form.qualification || null, blood_group: form.blood_group || null }
      : base;

    const table = isTeacher ? "teachers" : "staff";
    const { error } = record
      ? await supabase.from(table).update(payload).eq("id", record.id)
      : await supabase.from(table).insert(payload);
    setBusy(false);
    if (error) {
      toast.error(t("am.error"), { description: error.message });
      return;
    }
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  const title = record
    ? isTeacher
      ? t("am.editTeacher")
      : t("am.editStaff")
    : isTeacher
      ? t("am.addTeacher")
      : t("am.addStaff");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <PhotoUploadField
            label={t("up.photo")}
            value={form.photo_url}
            folder={`${kind}s/${record?.id ?? "new"}`}
            onChange={(v) => set("photo_url", v)}
            className="sm:col-span-2"
          />
          <TextField label={t("am.name")} value={form.full_name} onChange={(v) => set("full_name", v)} />
          <TextField label={t("am.nameBn")} value={form.full_name_bn} onChange={(v) => set("full_name_bn", v)} />
          <TextField label={t("am.employeeCode")} value={form.employee_code} onChange={(v) => set("employee_code", v)} />
          <TextField label={t("am.designation")} value={form.designation} onChange={(v) => set("designation", v)} />
          <TextField label={t("am.department")} value={form.department} onChange={(v) => set("department", v)} />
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
          {isTeacher && (
            <>
              <TextField label={t("am.qualification")} value={form.qualification} onChange={(v) => set("qualification", v)} />
              <TextField label={t("am.bloodGroup")} value={form.blood_group} onChange={(v) => set("blood_group", v)} />
            </>
          )}
          <TextField label={t("am.phone")} value={form.phone} onChange={(v) => set("phone", v)} />
          <TextField label={t("am.email")} type="email" value={form.email} onChange={(v) => set("email", v)} />
          <TextField label={t("am.joinDate")} type="date" value={form.join_date} onChange={(v) => set("join_date", v)} />
          <SelectField
            label={t("am.status")}
            value={form.status}
            onChange={(v) => set("status", v)}
            options={[
              { value: "active", label: t("am.active") },
              { value: "inactive", label: t("am.inactive") },
            ]}
          />
          <TextAreaField label={t("am.address")} value={form.address} onChange={(v) => set("address", v)} className="sm:col-span-2" />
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
