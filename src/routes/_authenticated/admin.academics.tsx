import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, Sparkles } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ClassDialog, SectionDialog, SubjectDialog } from "@/components/admin/AcademicsDialogs";
import { SubjectPresetDialog } from "@/components/admin/SubjectPresetDialog";
import { DepartmentDialog } from "@/components/admin/DepartmentDialog";
import {
  GroupDialog,
  YearDialog,
  ShiftDialog,
  RoutineDialog,
  AssignmentDialog,
  SyllabusDialog,
} from "@/components/admin/AcademicExtraDialogs";
import {
  useClasses,
  useSections,
  useSubjects,
  useTeachers,
  useGroups,
  useAcademicYears,
  useShifts,
  useRoutineSlots,
  useTeacherAssignments,
  useSyllabus,
  useDepartments,
  departmentKeys,
  type DepartmentRow,
  useInvalidateAdmin,
  adminKeys,
  type ClassRow,
  type SectionRow,
  type SubjectRow,
  type GroupRow,
  type AcademicYearRow,
  type ShiftRow,
  type RoutineSlotRow,
  type TeacherAssignmentRow,
  type SyllabusRow,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SelectField } from "@/components/admin/fields";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin/academics")({
  component: AcademicsPage,
});

const DAY_KEYS = ["ac.d0", "ac.d1", "ac.d2", "ac.d3", "ac.d4", "ac.d5", "ac.d6"] as const;

function AcademicsPage() {
  const { t, lang } = useApp();
  const localized = useLocalized();
  const invalidate = useInvalidateAdmin();
  const { data: classes = [], isLoading: classesLoading } = useClasses();
  const { data: sections = [], isLoading: sectionsLoading } = useSections();
  const { data: subjects = [], isLoading: subjectsLoading } = useSubjects();
  const { data: teachers = [] } = useTeachers();
  const { data: groups = [], isLoading: groupsLoading } = useGroups();
  const { data: years = [], isLoading: yearsLoading } = useAcademicYears();
  const { data: shifts = [], isLoading: shiftsLoading } = useShifts();
  const { data: slots = [], isLoading: slotsLoading } = useRoutineSlots();
  const { data: assignments = [], isLoading: assignmentsLoading } = useTeacherAssignments();
  const { data: syllabus = [], isLoading: syllabusLoading } = useSyllabus();
  const { data: departments = [], isLoading: depLoading } = useDepartments();
  const [depDlg, setDepDlg] = useState<{ open: boolean; rec: DepartmentRow | null }>({ open: false, rec: null });

  const [classDlg, setClassDlg] = useState<{ open: boolean; rec: ClassRow | null }>({ open: false, rec: null });
  const [sectionDlg, setSectionDlg] = useState<{ open: boolean; rec: SectionRow | null }>({ open: false, rec: null });
  const [subjectDlg, setSubjectDlg] = useState<{ open: boolean; rec: SubjectRow | null }>({ open: false, rec: null });
  const [presetDlg, setPresetDlg] = useState(false);
  const [groupDlg, setGroupDlg] = useState<{ open: boolean; rec: GroupRow | null }>({ open: false, rec: null });
  const [yearDlg, setYearDlg] = useState<{ open: boolean; rec: AcademicYearRow | null }>({ open: false, rec: null });
  const [shiftDlg, setShiftDlg] = useState<{ open: boolean; rec: ShiftRow | null }>({ open: false, rec: null });
  const [routineDlg, setRoutineDlg] = useState<{ open: boolean; rec: RoutineSlotRow | null }>({ open: false, rec: null });
  const [assignDlg, setAssignDlg] = useState<{ open: boolean; rec: TeacherAssignmentRow | null }>({ open: false, rec: null });
  const [syllabusDlg, setSyllabusDlg] = useState<{ open: boolean; rec: SyllabusRow | null }>({ open: false, rec: null });

  const [routineClass, setRoutineClass] = useState("");

  const classMap = useMemo(
    () => Object.fromEntries(classes.map((c) => [c.id, (lang === "bn" ? c.name_bn : c.name) || c.name])),
    [classes, lang],
  );
  const sectionMap = useMemo(() => Object.fromEntries(sections.map((s) => [s.id, s.name])), [sections]);
  const subjectMap = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, localized(s, "name") || s.name])),
    [subjects, localized],
  );
  const teacherMap = useMemo(
    () => Object.fromEntries(teachers.map((tc) => [tc.id, (lang === "bn" ? tc.full_name_bn : tc.full_name) || tc.full_name])),
    [teachers, lang],
  );

  const empty = (loading: boolean, span: number) => (
    <TableRow>
      <TableCell colSpan={span} className="py-10 text-center text-muted-foreground">
        {loading ? t("common.loading") : t("am.noData")}
      </TableCell>
    </TableRow>
  );

  const classOptions = classes.map((c) => ({ value: c.id, label: classMap[c.id] }));
  const filteredSlots = routineClass ? slots.filter((s) => s.class_id === routineClass) : slots;

  return (
    <div>
      <PageHeader title={t("am.academics")} description={t("am.academicsDesc")} />

      <Tabs defaultValue="classes">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="classes">{t("am.classes")}</TabsTrigger>
          <TabsTrigger value="sections">{t("am.sections")}</TabsTrigger>
          <TabsTrigger value="subjects">{t("am.subjects")}</TabsTrigger>
          <TabsTrigger value="groups">{t("ac.groups")}</TabsTrigger>
          <TabsTrigger value="years">{t("ac.years")}</TabsTrigger>
          <TabsTrigger value="shifts">{t("ac.shifts")}</TabsTrigger>
          <TabsTrigger value="routine">{t("ac.routine")}</TabsTrigger>
          <TabsTrigger value="assignments">{t("ac.assignments")}</TabsTrigger>
          <TabsTrigger value="syllabus">{t("ac.syllabus")}</TabsTrigger>
          <TabsTrigger value="departments">{t("dep.title")}</TabsTrigger>
        </TabsList>

        {/* Classes */}
        <TabsContent value="classes" className="mt-4">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => setClassDlg({ open: true, rec: null })}>
              <Plus className="h-4 w-4" /> {t("am.addClass")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("am.name")}</TableHead>
                  <TableHead>{t("am.nameBn")}</TableHead>
                  <TableHead>{t("am.sortOrder")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classes.length === 0
                  ? empty(classesLoading, 4)
                  : classes.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-semibold text-foreground">{c.name}</TableCell>
                        <TableCell>{c.name_bn || "—"}</TableCell>
                        <TableCell>{c.sort_order}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setClassDlg({ open: true, rec: c })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="classes" id={c.id} onDeleted={() => invalidate(adminKeys.classes)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Sections */}
        <TabsContent value="sections" className="mt-4">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => setSectionDlg({ open: true, rec: null })} disabled={classes.length === 0}>
              <Plus className="h-4 w-4" /> {t("am.addSection")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("am.class")}</TableHead>
                  <TableHead>{t("am.name")}</TableHead>
                  <TableHead>{t("am.capacity")}</TableHead>
                  <TableHead>{t("am.room")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sections.length === 0
                  ? empty(sectionsLoading, 5)
                  : sections.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>{classMap[s.class_id] ?? "—"}</TableCell>
                        <TableCell className="font-semibold text-foreground">{s.name}</TableCell>
                        <TableCell>{s.capacity ?? "—"}</TableCell>
                        <TableCell>{s.room || "—"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setSectionDlg({ open: true, rec: s })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="sections" id={s.id} onDeleted={() => invalidate(adminKeys.sections)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Subjects */}
        <TabsContent value="subjects" className="mt-4">
          <div className="mb-3 flex flex-wrap justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPresetDlg(true)}
              disabled={classes.length === 0}
            >
              <Sparkles className="h-4 w-4" /> {t("am.presetSubjects")}
            </Button>
            <Button size="sm" onClick={() => setSubjectDlg({ open: true, rec: null })}>
              <Plus className="h-4 w-4" /> {t("am.addSubject")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("am.name")}</TableHead>
                  <TableHead>{t("am.class")}</TableHead>
                  <TableHead>{t("am.code")}</TableHead>
                  <TableHead>{t("am.fullMarks")}</TableHead>
                  <TableHead>{t("am.passMarks")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subjects.length === 0
                  ? empty(subjectsLoading, 6)
                  : subjects.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-semibold text-foreground">
                          {localized(s, "name") || s.name}
                          {s.is_optional && (
                            <Badge variant="secondary" className="ml-2">
                              {t("am.optional")}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>{s.class_id ? classMap[s.class_id] : t("am.noClass")}</TableCell>
                        <TableCell>{s.code || "—"}</TableCell>
                        <TableCell>{s.full_marks}</TableCell>
                        <TableCell>{s.pass_marks}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setSubjectDlg({ open: true, rec: s })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="subjects" id={s.id} onDeleted={() => invalidate(adminKeys.subjects)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Groups */}
        <TabsContent value="groups" className="mt-4">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => setGroupDlg({ open: true, rec: null })}>
              <Plus className="h-4 w-4" /> {t("ac.addGroup")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("am.name")}</TableHead>
                  <TableHead>{t("am.nameBn")}</TableHead>
                  <TableHead>{t("am.sortOrder")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groups.length === 0
                  ? empty(groupsLoading, 4)
                  : groups.map((g) => (
                      <TableRow key={g.id}>
                        <TableCell className="font-semibold text-foreground">{g.name}</TableCell>
                        <TableCell>{g.name_bn || "—"}</TableCell>
                        <TableCell>{g.sort_order}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setGroupDlg({ open: true, rec: g })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="groups" id={g.id} onDeleted={() => invalidate(adminKeys.groups)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Academic Years */}
        <TabsContent value="years" className="mt-4">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => setYearDlg({ open: true, rec: null })}>
              <Plus className="h-4 w-4" /> {t("ac.addYear")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("am.name")}</TableHead>
                  <TableHead>{t("ac.startDate")}</TableHead>
                  <TableHead>{t("ac.endDate")}</TableHead>
                  <TableHead>{t("ac.current")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {years.length === 0
                  ? empty(yearsLoading, 5)
                  : years.map((y) => (
                      <TableRow key={y.id}>
                        <TableCell className="font-semibold text-foreground">{y.name}</TableCell>
                        <TableCell>{y.start_date || "—"}</TableCell>
                        <TableCell>{y.end_date || "—"}</TableCell>
                        <TableCell>{y.is_current ? <Badge>{t("ac.current")}</Badge> : "—"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setYearDlg({ open: true, rec: y })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="academic_years" id={y.id} onDeleted={() => invalidate(adminKeys.academicYears)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Shifts */}
        <TabsContent value="shifts" className="mt-4">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => setShiftDlg({ open: true, rec: null })}>
              <Plus className="h-4 w-4" /> {t("ac.addShift")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("am.name")}</TableHead>
                  <TableHead>{t("am.nameBn")}</TableHead>
                  <TableHead>{t("ac.startTime")}</TableHead>
                  <TableHead>{t("ac.endTime")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shifts.length === 0
                  ? empty(shiftsLoading, 5)
                  : shifts.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-semibold text-foreground">{s.name}</TableCell>
                        <TableCell>{s.name_bn || "—"}</TableCell>
                        <TableCell>{s.start_time || "—"}</TableCell>
                        <TableCell>{s.end_time || "—"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setShiftDlg({ open: true, rec: s })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="shifts" id={s.id} onDeleted={() => invalidate(adminKeys.shifts)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Routine */}
        <TabsContent value="routine" className="mt-4">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div className="w-56">
              <SelectField
                label={t("ac.filterClass")}
                value={routineClass}
                onChange={setRoutineClass}
                options={[{ value: "", label: t("am.allClasses") }, ...classOptions]}
                placeholder={t("am.allClasses")}
              />
            </div>
            <Button size="sm" onClick={() => setRoutineDlg({ open: true, rec: null })} disabled={classes.length === 0}>
              <Plus className="h-4 w-4" /> {t("ac.addSlot")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("ac.day")}</TableHead>
                  <TableHead>{t("ac.period")}</TableHead>
                  <TableHead>{t("am.class")}</TableHead>
                  <TableHead>{t("am.section")}</TableHead>
                  <TableHead>{t("ac.subject")}</TableHead>
                  <TableHead>{t("ac.teacher")}</TableHead>
                  <TableHead>{t("ac.startTime")}</TableHead>
                  <TableHead>{t("ac.room")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSlots.length === 0
                  ? empty(slotsLoading, 9)
                  : filteredSlots.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>{t(DAY_KEYS[s.day_of_week] ?? "ac.d0")}</TableCell>
                        <TableCell>{s.period_no}</TableCell>
                        <TableCell>{s.class_id ? classMap[s.class_id] : "—"}</TableCell>
                        <TableCell>{s.section_id ? sectionMap[s.section_id] : t("ac.allSections")}</TableCell>
                        <TableCell>{s.subject_id ? subjectMap[s.subject_id] : "—"}</TableCell>
                        <TableCell>{s.teacher_id ? teacherMap[s.teacher_id] : "—"}</TableCell>
                        <TableCell>{s.start_time ? `${s.start_time}${s.end_time ? "–" + s.end_time : ""}` : "—"}</TableCell>
                        <TableCell>{s.room || "—"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setRoutineDlg({ open: true, rec: s })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="routine_slots" id={s.id} onDeleted={() => invalidate(adminKeys.routineSlots)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Teacher Assignments */}
        <TabsContent value="assignments" className="mt-4">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => setAssignDlg({ open: true, rec: null })} disabled={teachers.length === 0}>
              <Plus className="h-4 w-4" /> {t("ac.addAssignment")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("ac.teacher")}</TableHead>
                  <TableHead>{t("am.class")}</TableHead>
                  <TableHead>{t("am.section")}</TableHead>
                  <TableHead>{t("ac.subject")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.length === 0
                  ? empty(assignmentsLoading, 5)
                  : assignments.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-semibold text-foreground">{a.teacher_id ? teacherMap[a.teacher_id] : "—"}</TableCell>
                        <TableCell>{a.class_id ? classMap[a.class_id] : "—"}</TableCell>
                        <TableCell>{a.section_id ? sectionMap[a.section_id] : t("ac.allSections")}</TableCell>
                        <TableCell>{a.subject_id ? subjectMap[a.subject_id] : "—"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setAssignDlg({ open: true, rec: a })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="teacher_assignments" id={a.id} onDeleted={() => invalidate(adminKeys.teacherAssignments)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Syllabus */}
        <TabsContent value="syllabus" className="mt-4">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => setSyllabusDlg({ open: true, rec: null })}>
              <Plus className="h-4 w-4" /> {t("ac.addSyllabus")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("ac.title")}</TableHead>
                  <TableHead>{t("am.class")}</TableHead>
                  <TableHead>{t("ac.subject")}</TableHead>
                  <TableHead>{t("ac.attachment")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {syllabus.length === 0
                  ? empty(syllabusLoading, 5)
                  : syllabus.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-semibold text-foreground">{s.title}</TableCell>
                        <TableCell>{s.class_id ? classMap[s.class_id] : "—"}</TableCell>
                        <TableCell>{s.subject_id ? subjectMap[s.subject_id] : "—"}</TableCell>
                        <TableCell>
                          {s.file_url ? (
                            <a href={s.file_url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline">
                              {t("ac.viewFile")}
                            </a>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setSyllabusDlg({ open: true, rec: s })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="syllabus" id={s.id} onDeleted={() => invalidate(adminKeys.syllabus)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="departments" className="mt-4">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => setDepDlg({ open: true, rec: null })}>
              <Plus className="h-4 w-4" /> {t("dep.add")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("am.name")}</TableHead>
                  <TableHead>{t("am.nameBn")}</TableHead>
                  <TableHead>{t("dep.head")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.length === 0
                  ? empty(depLoading, 4)
                  : departments.map((d) => (
                      <TableRow key={d.id}>
                        <TableCell className="font-semibold text-foreground">{d.name}</TableCell>
                        <TableCell>{d.name_bn || "—"}</TableCell>
                        <TableCell>{d.head_teacher_id ? teacherMap[d.head_teacher_id] : "—"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => setDepDlg({ open: true, rec: d })}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <DeleteButton table="departments" id={d.id} onDeleted={() => invalidate(departmentKeys)} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      <DepartmentDialog
        open={depDlg.open}
        onOpenChange={(v) => setDepDlg((p) => ({ ...p, open: v }))}
        record={depDlg.rec}
        teachers={teachers}
        onSaved={() => invalidate(departmentKeys)}
      />

      <ClassDialog
        open={classDlg.open}
        onOpenChange={(v) => setClassDlg((p) => ({ ...p, open: v }))}
        record={classDlg.rec}
        onSaved={() => invalidate(adminKeys.classes)}
      />
      <SectionDialog
        open={sectionDlg.open}
        onOpenChange={(v) => setSectionDlg((p) => ({ ...p, open: v }))}
        record={sectionDlg.rec}
        classes={classes}
        onSaved={() => invalidate(adminKeys.sections)}
      />
      <SubjectDialog
        open={subjectDlg.open}
        onOpenChange={(v) => setSubjectDlg((p) => ({ ...p, open: v }))}
        record={subjectDlg.rec}
        classes={classes}
        onSaved={() => invalidate(adminKeys.subjects)}
      />
      <SubjectPresetDialog
        open={presetDlg}
        onOpenChange={setPresetDlg}
        classes={classes}
        existing={subjects}
        onSaved={() => invalidate(adminKeys.subjects)}
      />
      <GroupDialog
        open={groupDlg.open}
        onOpenChange={(v) => setGroupDlg((p) => ({ ...p, open: v }))}
        record={groupDlg.rec}
        onSaved={() => invalidate(adminKeys.groups)}
      />
      <YearDialog
        open={yearDlg.open}
        onOpenChange={(v) => setYearDlg((p) => ({ ...p, open: v }))}
        record={yearDlg.rec}
        onSaved={() => invalidate(adminKeys.academicYears)}
      />
      <ShiftDialog
        open={shiftDlg.open}
        onOpenChange={(v) => setShiftDlg((p) => ({ ...p, open: v }))}
        record={shiftDlg.rec}
        onSaved={() => invalidate(adminKeys.shifts)}
      />
      <RoutineDialog
        open={routineDlg.open}
        onOpenChange={(v) => setRoutineDlg((p) => ({ ...p, open: v }))}
        record={routineDlg.rec}
        classes={classes}
        sections={sections}
        subjects={subjects}
        teachers={teachers}
        defaultClassId={routineClass}
        onSaved={() => invalidate(adminKeys.routineSlots)}
      />
      <AssignmentDialog
        open={assignDlg.open}
        onOpenChange={(v) => setAssignDlg((p) => ({ ...p, open: v }))}
        record={assignDlg.rec}
        classes={classes}
        sections={sections}
        subjects={subjects}
        teachers={teachers}
        onSaved={() => invalidate(adminKeys.teacherAssignments)}
      />
      <SyllabusDialog
        open={syllabusDlg.open}
        onOpenChange={(v) => setSyllabusDlg((p) => ({ ...p, open: v }))}
        record={syllabusDlg.rec}
        classes={classes}
        subjects={subjects}
        onSaved={() => invalidate(adminKeys.syllabus)}
      />
    </div>
  );
}
