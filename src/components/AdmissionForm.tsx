import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FormState {
  student_name: string;
  guardian_name: string;
  mobile: string;
  class_applied: string;
  gender: string;
  date_of_birth: string;
  address: string;
  previous_institution: string;
}

const empty: FormState = {
  student_name: "",
  guardian_name: "",
  mobile: "",
  class_applied: "",
  gender: "",
  date_of_birth: "",
  address: "",
  previous_institution: "",
};

export function AdmissionDialog({ children }: { children: ReactNode }) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(empty);
  const [submitting, setSubmitting] = useState(false);

  const set = (k: keyof FormState, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.student_name || !form.mobile) return;
    setSubmitting(true);
    const { error } = await supabase.from("admission_applications").insert({
      student_name: form.student_name,
      guardian_name: form.guardian_name || null,
      mobile: form.mobile,
      class_applied: form.class_applied || null,
      gender: form.gender || null,
      date_of_birth: form.date_of_birth || null,
      address: form.address || null,
      previous_institution: form.previous_institution || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error(t("admform.error"));
      return;
    }
    toast.success(t("admform.success"));
    setForm(empty);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("admform.title")}</DialogTitle>
          <DialogDescription>{t("admform.subtitle")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="sn">{t("admform.studentName")} *</Label>
            <Input id="sn" required value={form.student_name} onChange={(e) => set("student_name", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="gn">{t("admform.guardianName")}</Label>
            <Input id="gn" value={form.guardian_name} onChange={(e) => set("guardian_name", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="mb">{t("admform.mobile")} *</Label>
            <Input id="mb" required inputMode="tel" value={form.mobile} onChange={(e) => set("mobile", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="cls">{t("admform.class")}</Label>
            <Input id="cls" value={form.class_applied} onChange={(e) => set("class_applied", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label>{t("admform.gender")}</Label>
            <Select value={form.gender} onValueChange={(v) => set("gender", v)}>
              <SelectTrigger>
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">{t("admform.male")}</SelectItem>
                <SelectItem value="female">{t("admform.female")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="dob">{t("admform.dob")}</Label>
            <Input id="dob" type="date" value={form.date_of_birth} onChange={(e) => set("date_of_birth", e.target.value)} />
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="pi">{t("admform.prevInstitution")}</Label>
            <Input id="pi" value={form.previous_institution} onChange={(e) => set("previous_institution", e.target.value)} />
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="addr">{t("admform.address")}</Label>
            <Textarea id="addr" rows={2} value={form.address} onChange={(e) => set("address", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}>
              {submitting ? t("common.loading") : t("admform.submit")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
