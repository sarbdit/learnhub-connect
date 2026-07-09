import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Check, X, Clock, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  useClasses,
  useSections,
  useStudents,
  useAttendanceByDate,
  useInvalidateAdmin,
  adminKeys,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/admin/attendance")({
  component: AttendancePage,
});

type Status = "present" | "absent" | "late";
const STATUSES: { value: Status; labelKey: string; icon: typeof Check; cls: string }[] = [
  { value: "present", labelKey: "att.present", icon: Check, cls: "bg-success text-success-foreground" },
  { value: "absent", labelKey: "att.absent", icon: X, cls: "bg-destructive text-destructive-foreground" },
  { value: "late", labelKey: "att.late", icon: Clock, cls: "bg-amber-500 text-white" },
];

function AttendancePage() {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const invalidate = useInvalidateAdmin();
  const { data: classes = [] } = useClasses();
  const { data: sections = [] } = useSections();
  const { data: students = [] } = useStudents();

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [marks, setMarks] = useState<Record<string, Status>>({});
  const [busy, setBusy] = useState(false);

  const { data: existing = [] } = useAttendanceByDate(date);

  const classSections = useMemo(
    () => sections.filter((s) => s.class_id === classId),
    [sections, classId],
  );

  const roster = useMemo(() => {
    return students.filter(
      (s) => (!classId || s.class_id === classId) && (!sectionId || s.section_id === sectionId),
    );
  }, [students, classId, sectionId]);

  useEffect(() => {
    const next: Record<string, Status> = {};
    for (const row of existing) {
      next[row.student_id] = (row.status as Status) ?? "present";
    }
    setMarks(next);
  }, [existing, date]);

  const setMark = (studentId: string, status: Status) =>
    setMarks((p) => ({ ...p, [studentId]: status }));

  const markAll = (status: Status) => {
    const next: Record<string, Status> = {};
    for (const s of roster) next[s.id] = status;
    setMarks(next);
  };

  const handleSave = async () => {
    if (roster.length === 0) {
      toast.error(t("att.noStudents"));
      return;
    }
    setBusy(true);
    const rows = roster.map((s) => ({
      student_id: s.id,
      class_id: s.class_id,
      section_id: s.section_id,
      date,
      status: marks[s.id] ?? "present",
      recorded_by: user?.id ?? null,
    }));
    const { error } = await supabase
      .from("attendance")
      .upsert(rows, { onConflict: "student_id,date" });
    setBusy(false);
    if (error) {
      toast.error(t("am.error"), { description: error.message });
      return;
    }
    toast.success(t("att.saved"));
    invalidate([...adminKeys.attendance, date]);
  };

  const summary = useMemo(() => {
    let present = 0, absent = 0, late = 0;
    for (const s of roster) {
      const m = marks[s.id] ?? "present";
      if (m === "present") present++;
      else if (m === "absent") absent++;
      else late++;
    }
    return { present, absent, late };
  }, [roster, marks]);

  return (
    <div>
      <PageHeader title={t("att.title")} description={t("att.desc")} />

      <div className="mb-6 grid gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:grid-cols-4">
        <div>
          <Label className="mb-1 block text-sm font-medium">{t("att.date")}</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <Label className="mb-1 block text-sm font-medium">{t("am.class")}</Label>
          <Select value={classId || undefined} onValueChange={(v) => { setClassId(v); setSectionId(""); }}>
            <SelectTrigger><SelectValue placeholder={t("att.selectClass")} /></SelectTrigger>
            <SelectContent>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>{(lang === "bn" ? c.name_bn : c.name) || c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1 block text-sm font-medium">{t("am.section")}</Label>
          <Select value={sectionId || undefined} onValueChange={setSectionId} disabled={!classId}>
            <SelectTrigger><SelectValue placeholder={t("att.allSections")} /></SelectTrigger>
            <SelectContent>
              {classSections.map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end">
          <Button className="w-full" onClick={() => void handleSave()} disabled={busy || roster.length === 0}>
            <Save className="h-4 w-4" /> {busy ? t("am.saving") : t("att.save")}
          </Button>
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
          </span>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card shadow-card">
        {roster.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">{t("att.pickClass")}</p>
        ) : (
          <ul className="divide-y divide-border">
            {roster.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold text-foreground">{(lang === "bn" ? s.full_name_bn : s.full_name) || s.full_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {s.roll ? `${t("am.roll")}: ${s.roll}` : s.student_code || ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  {STATUSES.map((st) => {
                    const active = (marks[s.id] ?? "present") === st.value;
                    return (
                      <button
                        key={st.value}
                        onClick={() => setMark(s.id, st.value)}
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
