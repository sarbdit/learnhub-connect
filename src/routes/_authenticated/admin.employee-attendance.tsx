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

      <AuditLogSection date={date} log={auditLog} teachers={teachers} staff={staff} />
    </div>
  );
}

function AuditLogSection({
  date,
  log,
  teachers,
  staff,
}: {
  date: string;
  log: import("@/lib/admin-data").EmployeeAttendanceAuditRow[];
  teachers: TeacherRow[];
  staff: StaffRow[];
}) {
  const { t } = useApp();
  const localized = useLocalized();
  const [profiles, setProfiles] = useState<Record<string, string>>({});

  const userIds = useMemo(
    () => Array.from(new Set(log.map((l) => l.changed_by).filter(Boolean) as string[])),
    [log],
  );

  useEffect(() => {
    if (userIds.length === 0) {
      setProfiles({});
      return;
    }
    let cancelled = false;
    void (async () => {
      const { data } = await supabase.from("profiles").select("id, full_name").in("id", userIds);
      if (cancelled) return;
      const map: Record<string, string> = {};
      for (const p of (data ?? []) as { id: string; full_name: string | null }[]) {
        map[p.id] = p.full_name || p.id.slice(0, 8);
      }
      setProfiles(map);
    })();
    return () => {
      cancelled = true;
    };
  }, [userIds]);

  const empName = (id: string) => {
    const e = teachers.find((x) => x.id === id) ?? staff.find((x) => x.id === id);
    return e ? localized(e, "full_name") || e.full_name : id.slice(0, 8);
  };

  return (
    <div className="mt-8 rounded-2xl border border-border bg-card shadow-card">
      <div className="border-b border-border px-5 py-3 font-semibold">
        {t("eatt.auditTitle")} · {date}
      </div>
      {log.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("eatt.auditEmpty")}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-2">{t("eatt.auditWhen")}</th>
                <th className="px-4 py-2">{t("eatt.auditWho")}</th>
                <th className="px-4 py-2">{t("eatt.auditEmployee")}</th>
                <th className="px-4 py-2">{t("eatt.auditAction")}</th>
                <th className="px-4 py-2">{t("eatt.auditChange")}</th>
              </tr>
            </thead>
            <tbody>
              {log.map((row) => (
                <tr key={row.id} className="border-t border-border">
                  <td className="whitespace-nowrap px-4 py-2 text-muted-foreground">
                    {new Date(row.changed_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-2">{row.changed_by ? profiles[row.changed_by] ?? "…" : "—"}</td>
                  <td className="px-4 py-2">
                    {empName(row.employee_id)}
                    <span className="ml-1 text-xs text-muted-foreground">({row.employee_type})</span>
                  </td>
                  <td className="px-4 py-2">
                    <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold uppercase">
                      {row.action}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">
                    {row.old_status ? t(`att.${row.old_status}`) : "—"}
                    {" → "}
                    {row.new_status ? t(`att.${row.new_status}`) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
