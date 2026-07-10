import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import type { FeePaymentRow, FeeTypeRow, StudentRow } from "@/lib/admin-data";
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
  payment: FeePaymentRow | null;
  prefillStudentId?: string | null;
  students: StudentRow[];
  feeTypes: FeeTypeRow[];
  onSaved: () => void;
}

type FormState = {
  student_id: string;
  fee_type_id: string;
  title: string;
  amount: string;
  discount: string;
  paid_amount: string;
  month: string;
  payment_date: string;
  method: string;
  status: string;
  note: string;
};

const empty = (): FormState => ({
  student_id: "",
  fee_type_id: "",
  title: "",
  amount: "",
  discount: "0",
  paid_amount: "",
  month: "",
  payment_date: new Date().toISOString().slice(0, 10),
  method: "cash",
  status: "paid",
  note: "",
});

export function FeePaymentDialog({ open, onOpenChange, payment, prefillStudentId, students, feeTypes, onSaved }: Props) {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const [form, setForm] = useState<FormState>(empty());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      payment
        ? {
            student_id: payment.student_id ?? "",
            fee_type_id: payment.fee_type_id ?? "",
            title: payment.title ?? "",
            amount: String(payment.amount ?? ""),
            discount: String(payment.discount ?? "0"),
            paid_amount: String(payment.paid_amount ?? ""),
            month: payment.month ?? "",
            payment_date: payment.payment_date ?? new Date().toISOString().slice(0, 10),
            method: payment.method ?? "cash",
            status: payment.status ?? "paid",
            note: payment.note ?? "",
          }
        : { ...empty(), student_id: prefillStudentId ?? "", status: "due" },
    );
  }, [open, payment, prefillStudentId]);

  const set = (k: keyof FormState, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const studentOptions = useMemo(
    () =>
      students.map((s) => ({
        value: s.id,
        label: `${(lang === "bn" ? s.full_name_bn : s.full_name) || s.full_name}${s.student_code ? ` (${s.student_code})` : ""}`,
      })),
    [students, lang],
  );

  const onSelectFeeType = (id: string) => {
    const ft = feeTypes.find((f) => f.id === id);
    setForm((p) => ({
      ...p,
      fee_type_id: id,
      title: ft ? (lang === "bn" ? ft.name_bn || ft.name : ft.name) : p.title,
      amount: ft ? String(ft.amount) : p.amount,
      paid_amount: ft && !p.paid_amount ? String(ft.amount) : p.paid_amount,
    }));
  };

  const handleSave = async () => {
    if (!form.student_id) {
      toast.error(t("fin.requiredStudent"));
      return;
    }
    if (!form.title.trim()) {
      toast.error(t("fin.requiredTitle"));
      return;
    }
    setBusy(true);
    const payload = {
      student_id: form.student_id,
      fee_type_id: form.fee_type_id || null,
      title: form.title,
      amount: Number(form.amount) || 0,
      discount: Number(form.discount) || 0,
      paid_amount: Number(form.paid_amount) || 0,
      month: form.month || null,
      payment_date: form.payment_date || new Date().toISOString().slice(0, 10),
      method: form.method,
      status: form.status,
      note: form.note || null,
      received_by: payment ? undefined : user?.id ?? null,
    };
    const { error } = payment
      ? await supabase.from("fee_payments").update(payload).eq("id", payment.id)
      : await supabase.from("fee_payments").insert(payload);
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
          <DialogTitle>{payment ? t("fin.editFee") : t("fin.collectFee")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label={t("fin.student")}
            value={form.student_id}
            onChange={(v) => set("student_id", v)}
            options={studentOptions}
            placeholder={t("fin.selectStudent")}
            className="sm:col-span-2"
          />
          <SelectField
            label={t("fin.feeTypes")}
            value={form.fee_type_id}
            onChange={onSelectFeeType}
            options={feeTypes.map((f) => ({ value: f.id, label: (lang === "bn" ? f.name_bn : f.name) || f.name }))}
            placeholder={t("fin.selectFeeType")}
          />
          <TextField label={t("fin.title")} value={form.title} onChange={(v) => set("title", v)} />
          <TextField label={t("fin.amount")} type="number" value={form.amount} onChange={(v) => set("amount", v)} />
          <TextField label={t("fin.discount")} type="number" value={form.discount} onChange={(v) => set("discount", v)} />
          <TextField label={t("fin.paidAmount")} type="number" value={form.paid_amount} onChange={(v) => set("paid_amount", v)} />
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
          <SelectField
            label={t("am.status")}
            value={form.status}
            onChange={(v) => set("status", v)}
            options={[
              { value: "paid", label: t("fin.paid") },
              { value: "partial", label: t("fin.partial") },
              { value: "due", label: t("fin.due") },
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
