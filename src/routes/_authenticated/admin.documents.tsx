import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Printer, FileText } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  useStudents,
  useClasses,
  useSections,
  useSubjects,
  useExams,
  useTeachers,
  useStaff,
  useExamResults,
  useGradeScale,
  gradeFor,
  type StudentRow,
} from "@/lib/admin-data";
import { printHtml } from "@/lib/print";
import {
  DOC_CSS,
  buildAdmitCard,
  buildTranscript,
  buildTransferCertificate,
  buildTestimonial,
  buildAttendanceSheet,
  buildRoutine,
  buildExamRoutine,
  buildTeacherIdCards,
  type DocCtx,
  type TranscriptRow,
} from "@/lib/documents";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin/documents")({
  component: DocumentsPage,
});

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-[180px] flex-1">
      <Label className="mb-1 block text-sm font-medium">{label}</Label>
      {children}
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-end gap-3">{children}</div>
    </div>
  );
}

const WEEK_DAYS_BN = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার"];
const WEEK_DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];

function DocumentsPage() {
  const { t, lang, institution } = useApp();
  const localized = useLocalized();
  const { data: students = [] } = useStudents();
  const { data: classes = [] } = useClasses();
  const { data: sections = [] } = useSections();
  const { data: subjects = [] } = useSubjects();
  const { data: exams = [] } = useExams();
  const { data: teachers = [] } = useTeachers();
  const { data: staff = [] } = useStaff();
  const { data: gradeScale = [] } = useGradeScale();

  const instName = localized(institution, "name") || t("app.name");
  const ctx: DocCtx = {
    instName,
    address: localized(institution, "address") || institution?.address,
    eiin: institution?.eiin,
    logoUrl: institution?.logo_url,
    academicYear: institution?.academic_year,
    contact: [institution?.phone, institution?.email].filter(Boolean).join(" · ") || null,
    t,
  };

  const clsName = (id?: string | null) => {
    const c = classes.find((x) => x.id === id);
    return c ? (lang === "bn" ? c.name_bn || c.name : c.name) : "";
  };
  const secName = (id?: string | null) => sections.find((x) => x.id === id)?.name ?? "";
  const stName = (s: StudentRow) => (lang === "bn" ? s.full_name_bn || s.full_name : s.full_name) || s.full_name;
  const subjName = (id: string) => {
    const s = subjects.find((x) => x.id === id);
    return s ? (lang === "bn" ? s.name_bn || s.name : s.name) : "";
  };
  const examName = (id: string) => {
    const e = exams.find((x) => x.id === id);
    return e ? (lang === "bn" ? e.name_bn || e.name : e.name) : "";
  };
  const subjectsForClass = (classId?: string | null) =>
    subjects
      .filter((s) => !classId || s.class_id === classId)
      .map((s) => (lang === "bn" ? s.name_bn || s.name : s.name));

  const extraCss = DOC_CSS;

  return (
    <div>
      <PageHeader title={t("doc.title")} description={t("doc.desc")} />

      <Tabs defaultValue="admit" className="space-y-5">
        <TabsList className="flex h-auto flex-wrap justify-start gap-1">
          <TabsTrigger value="admit">{t("doc.tab.admit")}</TabsTrigger>
          <TabsTrigger value="transcript">{t("doc.tab.transcript")}</TabsTrigger>
          <TabsTrigger value="tc">{t("doc.tab.tc")}</TabsTrigger>
          <TabsTrigger value="testimonial">{t("doc.tab.testimonial")}</TabsTrigger>
          <TabsTrigger value="attendance">{t("doc.tab.attendance")}</TabsTrigger>
          <TabsTrigger value="classroutine">{t("doc.tab.classroutine")}</TabsTrigger>
          <TabsTrigger value="examroutine">{t("doc.tab.examroutine")}</TabsTrigger>
          <TabsTrigger value="teacherid">{t("doc.tab.teacherid")}</TabsTrigger>
        </TabsList>

        <TabsContent value="admit">
          <AdmitTab
            ctx={ctx}
            extraCss={extraCss}
            students={students}
            exams={exams}
            examName={examName}
            clsName={clsName}
            secName={secName}
            stName={stName}
            subjectsForClass={subjectsForClass}
          />
        </TabsContent>

        <TabsContent value="transcript">
          <TranscriptTab
            ctx={ctx}
            extraCss={extraCss}
            students={students}
            exams={exams}
            examName={examName}
            clsName={clsName}
            stName={stName}
            subjName={subjName}
            subjects={subjects}
            gradeScale={gradeScale}
          />
        </TabsContent>

        <TabsContent value="tc">
          <CertTab
            kind="tc"
            ctx={ctx}
            extraCss={extraCss}
            students={students}
            classes={classes}
            clsName={clsName}
            stName={stName}
          />
        </TabsContent>

        <TabsContent value="testimonial">
          <CertTab
            kind="testimonial"
            ctx={ctx}
            extraCss={extraCss}
            students={students}
            classes={classes}
            clsName={clsName}
            stName={stName}
          />
        </TabsContent>

        <TabsContent value="attendance">
          <AttendanceTab
            ctx={ctx}
            extraCss={extraCss}
            students={students}
            classes={classes}
            sections={sections}
            clsName={clsName}
            secName={secName}
            stName={stName}
          />
        </TabsContent>

        <TabsContent value="classroutine">
          <ClassRoutineTab
            ctx={ctx}
            extraCss={extraCss}
            classes={classes}
            clsName={clsName}
            lang={lang}
          />
        </TabsContent>

        <TabsContent value="examroutine">
          <ExamRoutineTab
            ctx={ctx}
            extraCss={extraCss}
            exams={exams}
            examName={examName}
            subjectsForClass={subjectsForClass}
          />
        </TabsContent>

        <TabsContent value="teacherid">
          <TeacherIdTab ctx={ctx} extraCss={extraCss} teachers={teachers} staff={staff} lang={lang} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ---------- Admit card ---------- */
function AdmitTab({
  ctx, extraCss, students, exams, examName, clsName, secName, stName, subjectsForClass,
}: any) {
  const { t } = useApp();
  const [examId, setExamId] = useState("");
  const [classId, setClassId] = useState("all");

  const exam = exams.find((e: any) => e.id === examId);
  const list = useMemo(
    () =>
      students
        .filter((s: StudentRow) => s.status === "active")
        .filter((s: StudentRow) => (classId === "all" ? true : s.class_id === classId))
        .filter((s: StudentRow) => (exam?.class_id ? s.class_id === exam.class_id : true)),
    [students, classId, exam],
  );

  const dateRange = exam ? [exam.start_date, exam.end_date].filter(Boolean).join(" – ") : "";

  const print = () => {
    if (!examId || list.length === 0) return;
    const body = list
      .map((s: StudentRow) =>
        buildAdmitCard(
          ctx,
          {
            name: stName(s),
            roll: s.roll,
            code: s.student_code,
            className: clsName(s.class_id),
            section: secName(s.section_id),
            photoUrl: s.photo_url,
          },
          examName(examId),
          subjectsForClass(s.class_id),
          dateRange,
        ),
      )
      .join("");
    printHtml(t("doc.admitCard"), body, { extraCss });
  };

  return (
    <Panel>
      <Field label={t("doc.selectExam")}>
        <Select value={examId} onValueChange={setExamId}>
          <SelectTrigger><SelectValue placeholder={t("doc.selectExam")} /></SelectTrigger>
          <SelectContent>
            {exams.map((e: any) => (
              <SelectItem key={e.id} value={e.id}>{examName(e.id)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field label={t("doc.selectClass")}>
        <Select value={classId} onValueChange={setClassId}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("idc.allClasses")}</SelectItem>
            {[...new Set(students.map((s: StudentRow) => s.class_id))].filter(Boolean).map((id: any) => (
              <SelectItem key={id} value={id}>{clsName(id)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Button onClick={print} disabled={!examId || list.length === 0}>
        <Printer className="h-4 w-4" /> {t("doc.print")} ({list.length})
      </Button>
    </Panel>
  );
}

/* ---------- Transcript ---------- */
function TranscriptTab({
  ctx, extraCss, students, exams, examName, clsName, stName, subjName, subjects, gradeScale,
}: any) {
  const { t } = useApp();
  const [examId, setExamId] = useState("");
  const [studentId, setStudentId] = useState("");
  const { data: results = [] } = useExamResults(examId);

  const studentResults = results.filter((r: any) => r.student_id === studentId);
  const student = students.find((s: StudentRow) => s.id === studentId);

  const print = () => {
    if (!examId || !studentId || !student) return;
    let full = 0, obtained = 0, failed = false;
    const rows: TranscriptRow[] = studentResults.map((r: any) => {
      const subj = subjects.find((s: any) => s.id === r.subject_id);
      const pass = subj?.pass_marks ?? 33;
      const f = Number(r.full_marks) || 0;
      const o = Number(r.marks_obtained) || 0;
      const fail = r.is_absent || o < pass;
      const percent = f > 0 ? (o / f) * 100 : 0;
      const band = fail ? null : gradeFor(percent, gradeScale);
      full += f; obtained += o;
      if (fail) failed = true;
      return {
        subject: subjName(r.subject_id),
        full: f,
        obtained: r.is_absent ? t("att.absent") : o,
        grade: fail ? "F" : band?.letter ?? "—",
        gpa: fail ? "0.00" : Number(band?.grade_point ?? 0).toFixed(2),
      };
    });
    const percent = full > 0 ? (obtained / full) * 100 : 0;
    const band = failed ? null : gradeFor(percent, gradeScale);
    const body = buildTranscript(
      ctx,
      { name: stName(student), roll: student.roll, code: student.student_code, className: clsName(student.class_id) },
      examName(examId),
      rows,
      {
        full,
        obtained,
        percent: percent.toFixed(2),
        gpa: failed ? "0.00" : Number(band?.grade_point ?? 0).toFixed(2),
        letter: failed ? "F" : band?.letter ?? "—",
        result: failed ? t("ex.fail") : t("ex.pass"),
      },
    );
    printHtml(t("doc.transcript"), body, { extraCss });
  };

  const studentOptions = useMemo(() => {
    const exam = exams.find((e: any) => e.id === examId);
    return students
      .filter((s: StudentRow) => (exam?.class_id ? s.class_id === exam.class_id : true))
      .filter((s: StudentRow) => s.status === "active");
  }, [students, exams, examId]);

  return (
    <Panel>
      <Field label={t("doc.selectExam")}>
        <Select value={examId} onValueChange={(v) => { setExamId(v); setStudentId(""); }}>
          <SelectTrigger><SelectValue placeholder={t("doc.selectExam")} /></SelectTrigger>
          <SelectContent>
            {exams.map((e: any) => (<SelectItem key={e.id} value={e.id}>{examName(e.id)}</SelectItem>))}
          </SelectContent>
        </Select>
      </Field>
      <Field label={t("doc.selectStudent")}>
        <Select value={studentId} onValueChange={setStudentId} disabled={!examId}>
          <SelectTrigger><SelectValue placeholder={t("doc.selectStudent")} /></SelectTrigger>
          <SelectContent>
            {studentOptions.map((s: StudentRow) => (
              <SelectItem key={s.id} value={s.id}>{stName(s)}{s.roll ? ` · ${s.roll}` : ""}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Button onClick={print} disabled={!studentId || studentResults.length === 0}>
        <Printer className="h-4 w-4" /> {t("doc.print")}
      </Button>
    </Panel>
  );
}

/* ---------- TC / Testimonial ---------- */
function CertTab({ kind, ctx, extraCss, students, clsName, stName }: any) {
  const { t } = useApp();
  const [studentId, setStudentId] = useState("");
  const student = students.find((s: StudentRow) => s.id === studentId);

  const print = () => {
    if (!student) return;
    const serial = `${new Date().getFullYear()}-${(student.student_code || student.roll || "").toString()}`;
    const info = {
      name: stName(student),
      fatherName: student.guardian_name,
      className: clsName(student.class_id),
      roll: student.roll,
      code: student.student_code,
      dob: student.date_of_birth,
      admissionDate: student.admission_date,
      religion: student.religion,
      gender: student.gender,
    };
    const body =
      kind === "tc"
        ? buildTransferCertificate(ctx, info, serial)
        : buildTestimonial(ctx, info, serial);
    printHtml(kind === "tc" ? t("doc.transferCert") : t("doc.testimonial"), body, { extraCss });
  };

  return (
    <Panel>
      <Field label={t("doc.selectStudent")}>
        <Select value={studentId} onValueChange={setStudentId}>
          <SelectTrigger><SelectValue placeholder={t("doc.selectStudent")} /></SelectTrigger>
          <SelectContent>
            {students.map((s: StudentRow) => (
              <SelectItem key={s.id} value={s.id}>{stName(s)}{s.roll ? ` · ${s.roll}` : ""}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Button onClick={print} disabled={!student}>
        <FileText className="h-4 w-4" /> {t("doc.print")}
      </Button>
    </Panel>
  );
}

/* ---------- Attendance sheet ---------- */
function AttendanceTab({ ctx, extraCss, students, sections, clsName, secName, stName }: any) {
  const { t } = useApp();
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("all");
  const [days, setDays] = useState(31);

  const classOptions = useMemo(
    () => [...new Set(students.map((s: StudentRow) => s.class_id))].filter(Boolean),
    [students],
  );
  const sectionOptions = useMemo(
    () => sections.filter((s: any) => s.class_id === classId),
    [sections, classId],
  );
  const list = useMemo(
    () =>
      students
        .filter((s: StudentRow) => s.status === "active")
        .filter((s: StudentRow) => s.class_id === classId)
        .filter((s: StudentRow) => (sectionId === "all" ? true : s.section_id === sectionId))
        .sort((a: StudentRow, b: StudentRow) => Number(a.roll ?? 0) - Number(b.roll ?? 0)),
    [students, classId, sectionId],
  );

  const print = () => {
    if (!classId || list.length === 0) return;
    const title = [clsName(classId), sectionId !== "all" ? secName(sectionId) : ""].filter(Boolean).join(" · ");
    const body = buildAttendanceSheet(
      ctx,
      title,
      list.map((s: StudentRow) => ({ name: stName(s), roll: s.roll })),
      Math.min(Math.max(days, 1), 31),
    );
    printHtml(t("doc.attendanceSheet"), body, { extraCss });
  };

  return (
    <Panel>
      <Field label={t("doc.selectClass")}>
        <Select value={classId} onValueChange={(v) => { setClassId(v); setSectionId("all"); }}>
          <SelectTrigger><SelectValue placeholder={t("doc.selectClass")} /></SelectTrigger>
          <SelectContent>
            {classOptions.map((id: any) => (<SelectItem key={id} value={id}>{clsName(id)}</SelectItem>))}
          </SelectContent>
        </Select>
      </Field>
      <Field label={t("doc.selectSection")}>
        <Select value={sectionId} onValueChange={setSectionId} disabled={!classId}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("doc.allSections")}</SelectItem>
            {sectionOptions.map((s: any) => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}
          </SelectContent>
        </Select>
      </Field>
      <Field label={t("doc.days")}>
        <Input type="number" min={1} max={31} value={days} onChange={(e) => setDays(Number(e.target.value))} />
      </Field>
      <Button onClick={print} disabled={!classId || list.length === 0}>
        <Printer className="h-4 w-4" /> {t("doc.print")} ({list.length})
      </Button>
    </Panel>
  );
}

/* ---------- Class routine ---------- */
function ClassRoutineTab({ ctx, extraCss, classes, clsName, lang }: any) {
  const { t } = useApp();
  const [classId, setClassId] = useState("");
  const [periods, setPeriods] = useState(8);

  const print = () => {
    if (!classId) return;
    const days = lang === "bn" ? WEEK_DAYS_BN : WEEK_DAYS_EN;
    const body = buildRoutine(ctx, clsName(classId), days, Math.min(Math.max(periods, 1), 12));
    printHtml(t("doc.classRoutine"), body, { extraCss });
  };

  return (
    <Panel>
      <Field label={t("doc.tab.teacherid")}>
        <Select value={classId} onValueChange={setClassId}>
          <SelectTrigger><SelectValue placeholder={t("doc.selectClass")} /></SelectTrigger>
          <SelectContent>
            {classes.map((c: any) => (<SelectItem key={c.id} value={c.id}>{clsName(c.id)}</SelectItem>))}
          </SelectContent>
        </Select>
      </Field>
      <Field label={t("doc.periods")}>
        <Input type="number" min={1} max={12} value={periods} onChange={(e) => setPeriods(Number(e.target.value))} />
      </Field>
      <Button onClick={print} disabled={!classId}>
        <Printer className="h-4 w-4" /> {t("doc.print")}
      </Button>
    </Panel>
  );
}

/* ---------- Exam routine ---------- */
function ExamRoutineTab({ ctx, extraCss, exams, examName, subjectsForClass }: any) {
  const { t } = useApp();
  const [examId, setExamId] = useState("");
  const exam = exams.find((e: any) => e.id === examId);

  const print = () => {
    if (!examId) return;
    const body = buildExamRoutine(ctx, examName(examId), subjectsForClass(exam?.class_id));
    printHtml(t("doc.examRoutine"), body, { extraCss });
  };

  return (
    <Panel>
      <Field label={t("doc.selectExam")}>
        <Select value={examId} onValueChange={setExamId}>
          <SelectTrigger><SelectValue placeholder={t("doc.selectExam")} /></SelectTrigger>
          <SelectContent>
            {exams.map((e: any) => (<SelectItem key={e.id} value={e.id}>{examName(e.id)}</SelectItem>))}
          </SelectContent>
        </Select>
      </Field>
      <Button onClick={print} disabled={!examId}>
        <Printer className="h-4 w-4" /> {t("doc.print")}
      </Button>
    </Panel>
  );
}

/* ---------- Teacher ID cards ---------- */
function TeacherIdTab({ ctx, extraCss, teachers, staff, lang }: any) {
  const { t } = useApp();
  const [source, setSource] = useState<"teacher" | "staff">("teacher");

  const list = source === "teacher" ? teachers : staff;
  const active = list.filter((p: any) => p.status === "active");

  const print = () => {
    if (active.length === 0) return;
    const cards = active.map((p: any) => ({
      name: (lang === "bn" ? p.full_name_bn || p.full_name : p.full_name) || p.full_name,
      code: p.employee_code,
      designation: p.designation,
      department: p.department,
      phone: p.phone,
      blood: p.blood_group ?? null,
      photoUrl: p.photo_url,
    }));
    const body = buildTeacherIdCards(ctx, cards, source === "teacher" ? t("doc.teacher") : t("doc.staff"));
    printHtml(t("doc.teacherId"), body, { extraCss });
  };

  return (
    <Panel>
      <Field label={t("doc.selectClass")}>
        <Select value={source} onValueChange={(v) => setSource(v as "teacher" | "staff")}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="teacher">{t("doc.teacher")}</SelectItem>
            <SelectItem value="staff">{t("doc.staff")}</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Button onClick={print} disabled={active.length === 0}>
        <Printer className="h-4 w-4" /> {t("doc.print")} ({active.length})
      </Button>
    </Panel>
  );
}
