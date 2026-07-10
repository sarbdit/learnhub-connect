import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Save, Download, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { downloadCsv, parseCsv } from "@/lib/csv";
import { useApp } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  useExams,
  useClasses,
  useSections,
  useSubjects,
  useStudents,
  useExamResults,
  useInvalidateAdmin,
  adminKeys,
  type ExamResultRow,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/admin/marks")({
  component: MarksPage,
});

type Entry = { marks: string; absent: boolean };

// Stable empty array so the results effect does not loop when no exam is selected.
const EMPTY_RESULTS: ExamResultRow[] = [];

function MarksPage() {
  const { t, lang } = useApp();
  const { user } = useAuth();
  const invalidate = useInvalidateAdmin();
  const { data: exams = [] } = useExams();
  const { data: classes = [] } = useClasses();
  const { data: sections = [] } = useSections();
  const { data: subjects = [] } = useSubjects();
  const { data: students = [] } = useStudents();

  const [examId, setExamId] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const [busy, setBusy] = useState(false);

  const { data: resultsData } = useExamResults(examId);
  const results = resultsData ?? EMPTY_RESULTS;

  const subject = subjects.find((s) => s.id === subjectId);
  const fullMarks = subject?.full_marks ?? 100;
  const passMarks = subject?.pass_marks ?? 33;

  const classSections = useMemo(() => sections.filter((s) => s.class_id === classId), [sections, classId]);
  const classSubjects = useMemo(
    () => subjects.filter((s) => !s.class_id || s.class_id === classId),
    [subjects, classId],
  );

  const roster = useMemo(
    () =>
      students.filter(
        (s) => (!classId || s.class_id === classId) && (!sectionId || s.section_id === sectionId),
      ),
    [students, classId, sectionId],
  );

  useEffect(() => {
    const next: Record<string, Entry> = {};
    for (const r of results) {
      if (r.subject_id === subjectId) {
        next[r.student_id] = { marks: String(r.marks_obtained ?? ""), absent: r.is_absent ?? false };
      }
    }
    setEntries(next);
  }, [results, subjectId]);

  const setEntry = (id: string, patch: Partial<Entry>) =>
    setEntries((p) => ({ ...p, [id]: { marks: p[id]?.marks ?? "", absent: p[id]?.absent ?? false, ...patch } }));

  const ready = examId && classId && subjectId && roster.length > 0;

  const handleSave = async () => {
    if (!ready) return;
    setBusy(true);
    const rows = roster.map((s) => {
      const e = entries[s.id] ?? { marks: "", absent: false };
      return {
        exam_id: examId,
        student_id: s.id,
        subject_id: subjectId,
        marks_obtained: e.absent ? 0 : Number(e.marks) || 0,
        full_marks: fullMarks,
        is_absent: e.absent,
        recorded_by: user?.id ?? null,
      };
    });
    const { error } = await supabase
      .from("exam_results")
      .upsert(rows, { onConflict: "exam_id,student_id,subject_id" });
    setBusy(false);
    if (error) {
      toast.error(t("am.error"), { description: error.message });
      return;
    }
    toast.success(t("ex.marksSaved"));
    invalidate([...adminKeys.examResults, examId]);
  };

  return (
    <div>
      <PageHeader title={t("ex.marks")} description={t("ex.marksDesc")} />

      <div className="mb-6 grid gap-4 rounded-2xl border border-border bg-card p-5 shadow-card sm:grid-cols-4">
        <div>
          <Label className="mb-1 block text-sm font-medium">{t("ex.exams")}</Label>
          <Select value={examId || undefined} onValueChange={setExamId}>
            <SelectTrigger><SelectValue placeholder={t("ex.selectExam")} /></SelectTrigger>
            <SelectContent>
              {exams.map((e) => (
                <SelectItem key={e.id} value={e.id}>{(lang === "bn" ? e.name_bn : e.name) || e.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1 block text-sm font-medium">{t("am.class")}</Label>
          <Select value={classId || undefined} onValueChange={(v) => { setClassId(v); setSectionId(""); setSubjectId(""); }}>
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
        <div>
          <Label className="mb-1 block text-sm font-medium">{t("ex.selectSubject")}</Label>
          <Select value={subjectId || undefined} onValueChange={setSubjectId} disabled={!classId}>
            <SelectTrigger><SelectValue placeholder={t("ex.selectSubject")} /></SelectTrigger>
            <SelectContent>
              {classSubjects.map((s) => (
                <SelectItem key={s.id} value={s.id}>{(lang === "bn" ? s.name_bn : s.name) || s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {ready && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold text-muted-foreground">
            {t("ex.fullMarks")}: {fullMarks} · {t("ex.pass")}: {passMarks}
          </span>
          <Button onClick={() => void handleSave()} disabled={busy}>
            <Save className="h-4 w-4" /> {busy ? t("am.saving") : t("ex.saveMarks")}
          </Button>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card shadow-card">
        {!ready ? (
          <p className="py-12 text-center text-muted-foreground">{t("ex.pickExamClassSubject")}</p>
        ) : (
          <ul className="divide-y divide-border">
            {roster.map((s) => {
              const e = entries[s.id] ?? { marks: "", absent: false };
              return (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-semibold text-foreground">{(lang === "bn" ? s.full_name_bn : s.full_name) || s.full_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {s.roll ? `${t("am.roll")}: ${s.roll}` : s.student_code || ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={e.absent}
                        onCheckedChange={(v) => setEntry(s.id, { absent: Boolean(v) })}
                      />
                      {t("ex.absent")}
                    </label>
                    <Input
                      type="number"
                      className="w-24"
                      value={e.absent ? "" : e.marks}
                      disabled={e.absent}
                      max={fullMarks}
                      min={0}
                      placeholder="—"
                      onChange={(ev) => setEntry(s.id, { marks: ev.target.value })}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
