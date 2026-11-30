import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/admin/AdminShell";
import { useComplaints, complaintKeys, COMPLAINT_STATUSES, type ComplaintRow } from "@/lib/complaints";
import { useStudents } from "@/lib/admin-data";
import { logActivity } from "@/lib/activity";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { SelectField } from "@/components/admin/fields";

export const Route = createFileRoute("/_authenticated/admin/complaints")({
  head: () => ({ meta: [{ title: "অভিযোগ ও সহায়তা — Smart Edu Manager" }] }),
  component: ComplaintsPage,
});

function ComplaintsPage() {
  const { t, lang } = useApp();
  const { data: rows = [], isLoading } = useComplaints();
  const { data: students = [] } = useStudents();
  const [filter, setFilter] = useState("");
  const list = filter ? rows.filter((r) => r.status === filter) : rows;
  const sName = (id: string | null) => {
    const s = students.find((x) => x.id === id);
    return s ? (lang === "bn" ? s.full_name_bn : s.full_name) || s.full_name : "—";
  };
  return (
    <div>
      <PageHeader title={t("cp.title")} description={t("cp.desc")} />
      <div className="mb-4 w-56">
        <SelectField
          label={t("cp.status")}
          value={filter}
          onChange={setFilter}
          options={[{ value: "", label: t("adm.all") }, ...COMPLAINT_STATUSES.map((s) => ({ value: s, label: t(`cp.s_${s}`) }))]}
          placeholder={t("adm.all")}
        />
      </div>
      <div className="space-y-3">
        {isLoading ? (
          <p className="py-10 text-center text-muted-foreground">{t("common.loading")}</p>
        ) : list.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card py-10 text-center text-muted-foreground">{t("cp.empty")}</p>
        ) : (
          list.map((c) => <ComplaintCard key={c.id} c={c} studentName={sName(c.student_id)} />)
        )}
      </div>
    </div>
  );
}

function ComplaintCard({ c, studentName }: { c: ComplaintRow; studentName: string }) {
  const { t } = useApp();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [reply, setReply] = useState(c.admin_reply ?? "");
  const [status, setStatus] = useState(c.status);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const { error } = await supabase
      .from("complaints")
      .update({ admin_reply: reply || null, status, replied_by: user?.id ?? null, replied_at: new Date().toISOString() })
      .eq("id", c.id);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    void logActivity("complaint.reply", { entity: "complaints", entityId: c.id, description: c.subject });
    qc.invalidateQueries({ queryKey: complaintKeys.all });
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-bold text-foreground">{c.subject}</p>
          <p className="text-xs text-muted-foreground">
            {studentName} · {t(`cp.c_${c.category}`)} · {new Date(c.created_at).toLocaleString()}
          </p>
        </div>
        <Badge variant={c.status === "resolved" || c.status === "closed" ? "default" : "secondary"}>{t(`cp.s_${c.status}`)}</Badge>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm text-foreground">{c.message}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <Textarea rows={2} placeholder={t("cp.replyPh")} value={reply} onChange={(e) => setReply(e.target.value)} />
        <div className="space-y-2">
          <SelectField label={t("cp.status")} value={status} onChange={setStatus} options={COMPLAINT_STATUSES.map((s) => ({ value: s, label: t(`cp.s_${s}`) }))} />
          <Button className="w-full" size="sm" onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("cp.sendReply")}</Button>
        </div>
      </div>
    </div>
  );
}
