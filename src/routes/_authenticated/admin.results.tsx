import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Trophy } from "lucide-react";
import { useApp } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  useExams,
  useStudents,
  useSubjects,
  useExamResults,
  useGradeScale,
  gradeFor,
} from "@/lib/admin-data";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin/results")({
  component: ResultsPage,
});

function StatCard({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <p className={`mt-1 text-2xl font-extrabold ${tone ?? "text-foreground"}`}>{value}</p>
    </div>
  );
}

function ResultsPage() {
  const { t, lang } = useApp();
  const { data: exams = [] } = useExams();
  const { data: students = [] } = useStudents();
  const { data: subjects = [] } = useSubjects();
  const { data: gradeScale = [] } = useGradeScale();

  const [examId, setExamId] = useState("");
  const { data: results = [] } = useExamResults(examId);

  const subjMap = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, (lang === "bn" ? s.name_bn : s.name) || s.name])),
    [subjects, lang],
  );

  // Aggregate per student across subjects for the selected exam.
  const rows = useMemo(() => {
    const byStudent = new Map<string, { obtained: number; full: number; failed: boolean; subjects: number }>();
    for (const r of results) {
      const agg = byStudent.get(r.student_id) ?? { obtained: 0, full: 0, failed: false, subjects: 0 };
      const subj = subjects.find((s) => s.id === r.subject_id);
      const pass = subj?.pass_marks ?? 33;
      agg.obtained += Number(r.marks_obtained) || 0;
      agg.full += Number(r.full_marks) || 0;
      agg.subjects += 1;
      if (r.is_absent || (Number(r.marks_obtained) || 0) < pass) agg.failed = true;
      byStudent.set(r.student_id, agg);
    }
    const list = [...byStudent.entries()].map(([studentId, agg]) => {
      const student = students.find((s) => s.id === studentId);
      const percent = agg.full > 0 ? (agg.obtained / agg.full) * 100 : 0;
      const band = agg.failed ? null : gradeFor(percent, gradeScale);
      return {
        studentId,
        name: student ? (lang === "bn" ? student.full_name_bn || student.full_name : student.full_name) : "—",
        roll: student?.roll ?? "",
        obtained: agg.obtained,
        full: agg.full,
        percent,
        subjects: agg.subjects,
        failed: agg.failed,
        letter: agg.failed ? "F" : band?.letter ?? "—",
        gpa: agg.failed ? 0 : Number(band?.grade_point ?? 0),
      };
    });
    list.sort((a, b) => b.percent - a.percent);
    return list.map((r, i) => ({ ...r, rank: i + 1 }));
  }, [results, students, subjects, gradeScale, lang]);

  const appeared = rows.length;
  const passed = rows.filter((r) => !r.failed).length;
  const passRate = appeared > 0 ? Math.round((passed / appeared) * 100) : 0;

  return (
    <div>
      <PageHeader title={t("ex.results")} description={t("ex.resultsDesc")} />

      <div className="mb-6 max-w-md">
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

      {!examId ? (
        <div className="rounded-2xl border border-border bg-card py-12 text-center text-muted-foreground shadow-card">
          {t("ex.pickExam")}
        </div>
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-4">
            <StatCard label={t("ex.appeared")} value={String(appeared)} />
            <StatCard label={t("ex.passed")} value={String(passed)} tone="text-success" />
            <StatCard label={t("ex.failed")} value={String(appeared - passed)} tone="text-destructive" />
            <StatCard label={t("ex.passRate")} value={`${passRate}%`} tone="text-primary" />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("ex.rank")}</TableHead>
                  <TableHead>{t("fin.student")}</TableHead>
                  <TableHead>{t("am.roll")}</TableHead>
                  <TableHead>{t("ex.total")}</TableHead>
                  <TableHead>{t("ex.percent")}</TableHead>
                  <TableHead>{t("ex.grade")}</TableHead>
                  <TableHead>{t("ex.gpa")}</TableHead>
                  <TableHead>{t("ex.result")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="py-10 text-center text-muted-foreground">{t("am.noData")}</TableCell></TableRow>
                ) : (
                  rows.map((r) => (
                    <TableRow key={r.studentId}>
                      <TableCell className="font-semibold">
                        {r.rank <= 3 && !r.failed ? (
                          <span className="inline-flex items-center gap-1 text-primary"><Trophy className="h-4 w-4" />{r.rank}</span>
                        ) : r.rank}
                      </TableCell>
                      <TableCell className="font-semibold text-foreground">{r.name}</TableCell>
                      <TableCell>{r.roll || "—"}</TableCell>
                      <TableCell>{r.obtained} / {r.full}</TableCell>
                      <TableCell>{r.percent.toFixed(2)}%</TableCell>
                      <TableCell className="font-semibold">{r.letter}</TableCell>
                      <TableCell>{r.gpa.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={r.failed ? "destructive" : "default"}>
                          {r.failed ? t("ex.fail") : t("ex.pass")}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
