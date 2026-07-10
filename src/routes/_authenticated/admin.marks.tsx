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

  const fileRef = useRef<HTMLInputElement>(null);

  const studentName = (s: (typeof roster)[number]) =>
    (lang === "bn" ? s.full_name_bn : s.full_name) || s.full_name;

  const handleTemplate = () => {
    if (!ready) return;
    const examName = exams.find((e) => e.id === examId);
    const subjName = subject ? (lang === "bn" ? subject.name_bn : subject.name) || subject.name : "";
    downloadCsv(
      `marks-template-${subjName || "subject"}.csv`,
      roster,
      [
        { header: "student_code", pick: (s) => s.student_code ?? "" },
        { header: "roll", pick: (s) => s.roll ?? "" },
        { header: "name", pick: (s) => studentName(s) },
        { header: "marks", pick: (s) => entries[s.id]?.absent ? "" : entries[s.id]?.marks ?? "" },
        { header: "absent", pick: (s) => (entries[s.id]?.absent ? "1" : "") },
      ],
    );
    void examName;
  };

  const handleImportFile = async (file: File) => {
    let rows: Record<string, string>[];
    try {
      rows = parseCsv(await file.text());
    } catch {
      toast.error(t("ex.importInvalid"));
      return;
    }
    if (rows.length === 0 || (!("marks" in rows[0]) && !("absent" in rows[0]))) {
      toast.error(t("ex.importInvalid"));
      return;
    }

    // Build lookup maps for matching by student code or roll.
    const byCode = new Map(roster.filter((s) => s.student_code).map((s) => [String(s.student_code).toLowerCase(), s.id]));
    const byRoll = new Map(roster.filter((s) => s.roll != null).map((s) => [String(s.roll).toLowerCase(), s.id]));

    const next: Record<string, Entry> = { ...entries };
    let matched = 0;
    for (const row of rows) {
      const code = (row["student_code"] ?? "").toLowerCase();
      const roll = (row["roll"] ?? "").toLowerCase();
      const id = (code && byCode.get(code)) || (roll && byRoll.get(roll)) || null;
      if (!id) continue;
      const absentRaw = (row["absent"] ?? "").toLowerCase().trim();
      const absent = ["1", "true", "yes", "y"].includes(absentRaw);
      next[id] = {
        marks: absent ? "" : (row["marks"] ?? "").trim(),
        absent,
      };
      matched++;
    }

    if (matched === 0) {
      toast.error(t("ex.importNoMatch"));
      return;
    }
    setEntries(next);
    toast.success(`${matched} ${t("ex.importLoaded")}`, { description: t("ex.importReview") });
  };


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
        <>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-muted-foreground">
              {t("ex.fullMarks")}: {fullMarks} · {t("ex.pass")}: {passMarks}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" onClick={handleTemplate}>
                <Download className="h-4 w-4" /> {t("ex.downloadTemplate")}
              </Button>
              <Button variant="outline" onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4" /> {t("ex.importCsv")}
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(ev) => {
                  const f = ev.target.files?.[0];
                  if (f) void handleImportFile(f);
                  ev.target.value = "";
                }}
              />
              <Button onClick={() => void handleSave()} disabled={busy}>
                <Save className="h-4 w-4" /> {busy ? t("am.saving") : t("ex.saveMarks")}
              </Button>
            </div>
          </div>
          <p className="mb-4 text-xs text-muted-foreground">{t("ex.importHint")}</p>
        </>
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
