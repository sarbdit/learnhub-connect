import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import type { ClassRow, FeeTypeRow } from "@/lib/admin-data";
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
  feeType: FeeTypeRow | null;
  classes: ClassRow[];
  onSaved: () => void;
}

type FormState = {
  name: string;
  name_bn: string;
  class_id: string;
  amount: string;
  frequency: string;
  is_active: boolean;
};

const empty = (): FormState => ({
  name: "",
  name_bn: "",
  class_id: "",
  amount: "",
  frequency: "monthly",
  is_active: true,
});

export function FeeTypeDialog({ open, onOpenChange, feeType, classes, onSaved }: Props) {
  const { t, lang } = useApp();
  const [form, setForm] = useState<FormState>(empty());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      feeType
        ? {
            name: feeType.name ?? "",
            name_bn: feeType.name_bn ?? "",
            class_id: feeType.class_id ?? "",
            amount: String(feeType.amount ?? ""),
            frequency: feeType.frequency ?? "monthly",
            is_active: feeType.is_active ?? true,
          }
        : empty(),
    );
  }, [open, feeType]);

  const set = (k: keyof FormState, v: string | boolean) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error(t("fin.requiredTitle"));
      return;
    }
    setBusy(true);
    const payload = {
      name: form.name,
      name_bn: form.name_bn || null,
      class_id: form.class_id || null,
      amount: Number(form.amount) || 0,
      frequency: form.frequency,
      is_active: form.is_active,
    };
    const { error } = feeType
      ? await supabase.from("fee_types").update(payload).eq("id", feeType.id)
      : await supabase.from("fee_types").insert(payload);
    setBusy(false);
    if (error) {
      toast.error(t("am.error"), { description: error.message });
      return;
    }
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  const classOptions = [
    { value: "", label: t("am.allClasses") },
    ...classes.map((c) => ({ value: c.id, label: (lang === "bn" ? c.name_bn : c.name) || c.name })),
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{feeType ? t("fin.editFeeType") : t("fin.addFeeType")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label={t("am.name")} value={form.name} onChange={(v) => set("name", v)} />
          <TextField label={t("am.nameBn")} value={form.name_bn} onChange={(v) => set("name_bn", v)} />
          <SelectField
            label={t("am.class")}
            value={form.class_id}
            onChange={(v) => set("class_id", v)}
            options={classOptions}
            placeholder={t("am.allClasses")}
          />
          <SelectField
            label={t("fin.frequency")}
            value={form.frequency}
            onChange={(v) => set("frequency", v)}
            options={[
              { value: "monthly", label: t("fin.monthly") },
              { value: "yearly", label: t("fin.yearly") },
              { value: "one_time", label: t("fin.oneTime") },
            ]}
          />
          <TextField label={t("fin.amount")} type="number" value={form.amount} onChange={(v) => set("amount", v)} />
          <SwitchField label={t("am.active")} checked={form.is_active} onChange={(v) => set("is_active", v)} className="sm:mt-6" />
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
