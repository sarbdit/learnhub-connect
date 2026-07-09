import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import type { TransactionRow } from "@/lib/admin-data";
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
  transaction: TransactionRow | null;
  onSaved: () => void;
}

type FormState = {
  type: string;
  category: string;
  title: string;
  amount: string;
  date: string;
  method: string;
  reference: string;
  note: string;
};

const empty = (): FormState => ({
  type: "income",
  category: "",
  title: "",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  method: "cash",
  reference: "",
  note: "",
});

export function TransactionDialog({ open, onOpenChange, transaction, onSaved }: Props) {
  const { t } = useApp();
  const { user } = useAuth();
  const [form, setForm] = useState<FormState>(empty());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      transaction
        ? {
            type: transaction.type ?? "income",
            category: transaction.category ?? "",
            title: transaction.title ?? "",
            amount: String(transaction.amount ?? ""),
            date: transaction.date ?? new Date().toISOString().slice(0, 10),
            method: transaction.method ?? "cash",
            reference: transaction.reference ?? "",
            note: transaction.note ?? "",
          }
        : empty(),
    );
  }, [open, transaction]);

  const set = (k: keyof FormState, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error(t("fin.requiredTitle"));
      return;
    }
    setBusy(true);
    const payload = {
      type: form.type,
      category: form.category || null,
      title: form.title,
      amount: Number(form.amount) || 0,
      date: form.date || new Date().toISOString().slice(0, 10),
      method: form.method,
      reference: form.reference || null,
      note: form.note || null,
      created_by: transaction ? undefined : user?.id ?? null,
    };
    const { error } = transaction
      ? await supabase.from("transactions").update(payload).eq("id", transaction.id)
      : await supabase.from("transactions").insert(payload);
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
          <DialogTitle>{transaction ? t("fin.editTransaction") : t("fin.addTransaction")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label={t("fin.type")}
            value={form.type}
            onChange={(v) => set("type", v)}
            options={[
              { value: "income", label: t("fin.income") },
              { value: "expense", label: t("fin.expense") },
            ]}
          />
          <TextField label={t("fin.category")} value={form.category} onChange={(v) => set("category", v)} />
          <TextField label={t("fin.title")} value={form.title} onChange={(v) => set("title", v)} className="sm:col-span-2" />
          <TextField label={t("fin.amount")} type="number" value={form.amount} onChange={(v) => set("amount", v)} />
          <TextField label={t("fin.date")} type="date" value={form.date} onChange={(v) => set("date", v)} />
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
          <TextField label={t("fin.reference")} value={form.reference} onChange={(v) => set("reference", v)} />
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
