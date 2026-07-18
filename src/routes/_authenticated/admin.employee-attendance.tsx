import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Check, X, Clock, Plane, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp, useLocalized } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  useTeachers,
  useStaff,
  useEmployeeAttendanceByDate,
  useEmployeeAttendanceAudit,
  useInvalidateAdmin,
  adminKeys,
  type TeacherRow,
  type StaffRow,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/admin/employee-attendance")({
  component: EmployeeAttendancePage,
});

type Status = "present" | "absent" | "late" | "leave";
type Kind = "teacher" | "staff";

const STATUSES: { value: Status; labelKey: string; icon: typeof Check; cls: string }[] = [
  { value: "present", labelKey: "att.present", icon: Check, cls: "bg-success text-success-foreground" },
  { value: "absent", labelKey: "att.absent", icon: X, cls: "bg-destructive text-destructive-foreground" },
  { value: "late", labelKey: "att.late", icon: Clock, cls: "bg-amber-500 text-white" },
  { value: "leave", labelKey: "att.leave", icon: Plane, cls: "bg-primary text-primary-foreground" },
];

function EmployeeAttendancePage() {
  const { t } = useApp();
  const localized = useLocalized();
  const { user } = useAuth();
  const invalidate = useInvalidateAdmin();
  const { data: teachers = [] } = useTeachers();
  const { data: staff = [] } = useStaff();

  const [kind, setKind] = useState<Kind>("teacher");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [marks, setMarks] = useState<Record<string, Status>>({});
  const [busy, setBusy] = useState(false);

  const { data: existing = [] } = useEmployeeAttendanceByDate(date);
  const { data: auditLog = [] } = useEmployeeAttendanceAudit(date);

  const roster = useMemo(
    () => ((kind === "teacher" ? teachers : staff) as (TeacherRow | StaffRow)[]).filter((r) => r.status === "active"),
    [kind, teachers, staff],
  );

  useEffect(() => {
    const next: Record<string, Status> = {};
    for (const row of existing) {
      next[row.employee_id] = (row.status as Status) ?? "present";
    }
    setMarks(next);
  }, [existing, date]);

  const setMark = (id: string, status: Status) => setMarks((p) => ({ ...p, [id]: status }));

  const markAll = (status: Status) => {
    const next: Record<string, Status> = { ...marks };
    for (const r of roster) next[r.id] = status;
    setMarks(next);
  };

  const [confirmOpen, setConfirmOpen] = useState(false);

  const rosterExistingCount = useMemo(
    () => existing.filter((e) => e.employee_type === kind && roster.some((r) => r.id === e.employee_id)).length,
    [existing, roster, kind],
  );

  const performSave = async () => {
    setBusy(true);
    const rows = roster.map((r) => ({
      employee_id: r.id,
      employee_type: kind,
      date,
      status: marks[r.id] ?? "present",
      recorded_by: user?.id ?? null,
    }));
    const { error } = await supabase
      .from("employee_attendance")
      .upsert(rows, { onConflict: "employee_id,date" });
    setBusy(false);
    if (error) {
      toast.error(t("am.error"), { description: error.message });
      return;
    }
    toast.success(t("att.saved"));
    invalidate([...adminKeys.employeeAttendance, date]);
    invalidate(["admin", "employee_attendance_audit", date]);
  };

  const handleSave = () => {
    if (roster.length === 0) {
      toast.error(t("eatt.noEmployees"));
      return;
    }
    if (rosterExistingCount > 0) {
      setConfirmOpen(true);
      return;
    }
    void performSave();
  };


  const summary = useMemo(() => {
    const s = { present: 0, absent: 0, late: 0, leave: 0 };
    for (const r of roster) s[marks[r.id] ?? "present"]++;
    return s;
  }, [roster, marks]);

  return (
    <div>
      <PageHeader title={t("eatt.title")} description={t("eatt.desc")} />

      <div className="mb-6 grid gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:grid-cols-3">
        <div>
          <Label className="mb-1 block text-sm font-medium">{t("att.date")}</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="sm:col-span-2 flex items-end">
          <Tabs value={kind} onValueChange={(v) => setKind(v as Kind)} className="w-full">
            <TabsList>
              <TabsTrigger value="teacher">{t("eatt.teachers")}</TabsTrigger>
              <TabsTrigger value="staff">{t("eatt.staff")}</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {roster.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-muted-foreground">{t("att.markAll")}:</span>
          {STATUSES.map((s) => (
            <Button key={s.value} variant="outline" size="sm" onClick={() => markAll(s.value)}>
              {t(s.labelKey)}
            </Button>
          ))}
          <span className="ml-auto text-sm font-semibold">
            <span className="text-success">{t("att.present")}: {summary.present}</span>
            {" · "}
            <span className="text-destructive">{t("att.absent")}: {summary.absent}</span>
            {" · "}
            <span className="text-amber-600">{t("att.late")}: {summary.late}</span>
            {" · "}
            <span className="text-primary">{t("att.leave")}: {summary.leave}</span>
          </span>
        </div>
      )}

      {rosterExistingCount > 0 && (
        <div className="mb-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-700 dark:text-amber-300">
          ⚠ {t("eatt.existingWarn").replace("{n}", String(rosterExistingCount))}
        </div>
      )}

      <div className="mb-4 flex justify-end">
        <Button onClick={handleSave} disabled={busy || roster.length === 0}>
          <Save className="h-4 w-4" /> {busy ? t("am.saving") : t("att.save")}
        </Button>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("eatt.overwriteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("eatt.overwriteDesc").replace("{n}", String(rosterExistingCount)).replace("{date}", date)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("am.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void performSave()}>{t("att.save")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>


      <div className="rounded-2xl border border-border bg-card shadow-card">
        {roster.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">{t("eatt.noEmployees")}</p>
        ) : (
          <ul className="divide-y divide-border">
            {roster.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold text-foreground">
                    {localized(r, "full_name") || r.full_name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {r.designation || r.employee_code || ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((st) => {
                    const active = (marks[r.id] ?? "present") === st.value;
                    return (
                      <button
                        key={st.value}
                        onClick={() => setMark(r.id, st.value)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                          active ? st.cls + " border-transparent" : "border-border text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        <st.icon className="h-4 w-4" /> {t(st.labelKey)}
                      </button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
