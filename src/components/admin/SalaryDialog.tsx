import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import type { SalaryPaymentRow, StaffRow, TeacherRow } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextField, SelectField, TextAreaField } from "@/components/admin/fields";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  salary: SalaryPaymentRow | null;
  teachers: TeacherRow[];
  staff: StaffRow[];
  onSaved: () => void;
}

type FormState = {
  employee_type: string;
  employee_id: string;
  employee_name: string;
  title: string;
  amount: string;
  month: string;
  payment_date: string;
  method: string;
  note: string;
};

const empty = (): FormState => ({
  employee_type: "teacher",
  employee_id: "",
  employee_name: "",
  title: "",
  amount: "",
  month: "",
  payment_date: new Date().toISOString().slice(0, 10),
  method: "cash",
  note: "",
});

export function SalaryDialog({ open, onOpenChange, salary, teachers, staff, onSaved }: Props) {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const [form, setForm] = useState<FormState>(empty());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      salary
        ? {
            employee_type: salary.employee_type ?? "teacher",
            employee_id: salary.employee_id ?? "",
            employee_name: salary.employee_name ?? "",
            title: salary.title ?? "",
            amount: String(salary.amount ?? ""),
            month: salary.month ?? "",
            payment_date: salary.payment_date ?? new Date().toISOString().slice(0, 10),
            method: salary.method ?? "cash",
            note: salary.note ?? "",
          }
        : empty(),
    );
  }, [open, salary]);

  const set = (k: keyof FormState, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const people = form.employee_type === "staff" ? staff : teachers;
  const peopleOptions = useMemo(
    () =>
      people.map((p) => ({
        value: p.id,
        label: `${(lang === "bn" ? p.full_name_bn : p.full_name) || p.full_name}${p.designation ? ` — ${p.designation}` : ""}`,
      })),
    [people, lang],
  );

  const onSelectPerson = (id: string) => {
    const person = people.find((p) => p.id === id);
    setForm((prev) => ({
      ...prev,
      employee_id: id,
      employee_name: person ? (lang === "bn" ? person.full_name_bn || person.full_name : person.full_name) : prev.employee_name,
    }));
  };

  const handleSave = async () => {
    if (!form.employee_id && !form.employee_name.trim()) {
      toast.error(t("fin.requiredEmployee"));
      return;
    }
    setBusy(true);
    const payload = {
      employee_type: form.employee_type,
      employee_id: form.employee_id || null,
      employee_name: form.employee_name,
      title: form.title || null,
      amount: Number(form.amount) || 0,
      month: form.month || null,
      payment_date: form.payment_date || new Date().toISOString().slice(0, 10),
      method: form.method,
      note: form.note || null,
      paid_by: salary ? undefined : user?.id ?? null,
    };
    const { error } = salary
      ? await supabase.from("salary_payments").update(payload).eq("id", salary.id)
      : await supabase.from("salary_payments").insert(payload);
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{salary ? t("fin.editSalary") : t("fin.addSalary")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label={t("fin.employeeType")}
            value={form.employee_type}
            onChange={(v) => setForm((p) => ({ ...p, employee_type: v, employee_id: "", employee_name: "" }))}
            options={[
              { value: "teacher", label: t("am.teachers") },
              { value: "staff", label: t("am.staff") },
            ]}
          />
          <SelectField
            label={t("fin.employee")}
            value={form.employee_id}
            onChange={onSelectPerson}
            options={peopleOptions}
            placeholder={t("fin.selectEmployee")}
          />
          <TextField label={t("fin.title")} value={form.title} onChange={(v) => set("title", v)} placeholder={t("fin.payroll")} />
          <TextField label={t("fin.amount")} type="number" value={form.amount} onChange={(v) => set("amount", v)} />
          <TextField label={t("fin.month")} value={form.month} onChange={(v) => set("month", v)} placeholder="July 2026" />
          <TextField label={t("fin.paymentDate")} type="date" value={form.payment_date} onChange={(v) => set("payment_date", v)} />
          <SelectField
            label={t("fin.method")}
            value={form.method}
            onChange={(v) => set("method", v)}
            options={[
              { value: "cash", label: t("fin.cash") },
              { value: "bkash", label: t("fin.bkash") },
              { value: "bank", label: t("fin.bank") },
              { value: "card", label: t("fin.card") },
            ]}
          />
          <TextAreaField label={t("fin.note")} value={form.note} onChange={(v) => set("note", v)} className="sm:col-span-2" />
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
