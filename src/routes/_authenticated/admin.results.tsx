import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Trophy, Printer } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  useExams,
  useStudents,
  useSubjects,
  useExamResults,
  useGradeScale,
  gradeFor,
  type ExamResultRow,
} from "@/lib/admin-data";
import { printHtml, esc } from "@/lib/print";
import { Button } from "@/components/ui/button";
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
  const { t, lang, institution } = useApp();
  const localized = useLocalized();
  const { data: exams = [] } = useExams();
  const { data: students = [] } = useStudents();
  const { data: subjects = [] } = useSubjects();
  const { data: gradeScale = [] } = useGradeScale();

  const [examId, setExamId] = useState("");
  const { data: results = [] } = useExamResults(examId);

  const selectedExam = exams.find((e) => e.id === examId);
  const instName = localized(institution, "name") || t("app.name");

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

  type Row = (typeof rows)[number];

  const marksheetHtml = (row: Row): string => {
    const subjResults: ExamResultRow[] = results.filter((r) => r.student_id === row.studentId);
    const logo = institution?.logo_url
      ? `<img class="logo" src="${esc(institution.logo_url)}" alt="" />`
      : `<div class="logo-fallback">${esc(instName.charAt(0) || "S")}</div>`;
    const examName = selectedExam ? (lang === "bn" ? selectedExam.name_bn || selectedExam.name : selectedExam.name) : "";
    const yearLine = [selectedExam?.academic_year, institution?.academic_year].filter(Boolean)[0];

    const bodyRows = subjResults
      .map((r) => {
        const subj = subjects.find((s) => s.id === r.subject_id);
        const pass = subj?.pass_marks ?? 33;
        const obtained = Number(r.marks_obtained) || 0;
        const full = Number(r.full_marks) || 0;
        const percent = full > 0 ? (obtained / full) * 100 : 0;
        const fail = r.is_absent || obtained < pass;
        const band = fail ? null : gradeFor(percent, gradeScale);
        return `<tr>
          <td>${esc(subjMap[r.subject_id] ?? "—")}</td>
          <td class="num">${esc(full)}</td>
          <td class="num">${r.is_absent ? esc(t("att.absent")) : esc(obtained)}</td>
          <td>${fail ? "F" : esc(band?.letter ?? "—")}</td>
          <td class="num">${fail ? "0.00" : Number(band?.grade_point ?? 0).toFixed(2)}</td>
        </tr>`;
      })
      .join("");

    return `
      <div class="card">
        <div class="head">
          ${logo}
          <div>
            <h1>${esc(instName)}</h1>
            ${institution?.address ? `<p>${esc(institution.address)}</p>` : ""}
            ${institution?.eiin ? `<p>EIIN: ${esc(institution.eiin)}</p>` : ""}
          </div>
        </div>
        <div class="doc-title">${esc(t("ex.marksheet"))}${examName ? ` — ${esc(examName)}` : ""}</div>
        <div class="meta">
          <span><b>${esc(t("fin.student"))}:</b> ${esc(row.name)}</span>
          <span><b>${esc(t("am.roll"))}:</b> ${esc(row.roll || "—")}</span>
          ${yearLine ? `<span><b>${esc(t("ex.year"))}:</b> ${esc(yearLine)}</span>` : ""}
        </div>
        <table>
          <thead>
            <tr>
              <th>${esc(t("ex.subject"))}</th>
              <th class="num">${esc(t("ex.fullMarks"))}</th>
              <th class="num">${esc(t("ex.obtained"))}</th>
              <th>${esc(t("ex.grade"))}</th>
              <th class="num">${esc(t("ex.gpa"))}</th>
            </tr>
          </thead>
          <tbody>${bodyRows}</tbody>
          <tfoot>
            <tr>
              <td>${esc(t("ex.total"))}</td>
              <td class="num">${esc(row.full)}</td>
              <td class="num">${esc(row.obtained)}</td>
              <td>${esc(row.letter)}</td>
              <td class="num">${row.gpa.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
        <div class="totals">
          <div class="row"><span>${esc(t("ex.percent"))}</span><span>${row.percent.toFixed(2)}%</span></div>
          <div class="row"><span>${esc(t("ex.rank"))}</span><span>${esc(row.rank)}</span></div>
          <div class="row grand"><span>${esc(t("ex.result"))}</span><span>${row.failed ? esc(t("ex.fail")) : esc(t("ex.pass"))} · ${esc(t("ex.gpa"))} ${row.gpa.toFixed(2)}</span></div>
        </div>
        <div class="sign">
          <div class="line">${esc(t("ex.remarks"))}</div>
          <div class="line">${esc(t("fin.signature"))}</div>
        </div>
      </div>`;
  };

  const printOne = (row: Row) => printHtml(`${t("ex.marksheet")} — ${row.name}`, marksheetHtml(row));
  const printAll = () => {
    if (rows.length === 0) return;
    printHtml(t("ex.marksheet"), rows.map(marksheetHtml).join(""));
  };

  return (
    <div>
      <PageHeader
        title={t("ex.results")}
        description={t("ex.resultsDesc")}
        action={
          examId && rows.length > 0 ? (
            <Button onClick={printAll}>
              <Printer className="h-4 w-4" /> {t("ex.printAll")}
            </Button>
          ) : undefined
        }
      />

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
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="py-10 text-center text-muted-foreground">{t("am.noData")}</TableCell></TableRow>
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
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" title={t("ex.printMarksheet")} onClick={() => printOne(r)}>
                          <Printer className="h-4 w-4" />
                        </Button>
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
