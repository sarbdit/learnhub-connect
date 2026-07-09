import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, Sparkles } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ClassDialog, SectionDialog, SubjectDialog } from "@/components/admin/AcademicsDialogs";
import { SubjectPresetDialog } from "@/components/admin/SubjectPresetDialog";
import {
  useClasses,
  useSections,
  useSubjects,
  useInvalidateAdmin,
  adminKeys,
  type ClassRow,
  type SectionRow,
  type SubjectRow,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

function AcademicsPage() {
  const { t, lang } = useApp();
  const localized = useLocalized();
  const invalidate = useInvalidateAdmin();
  const { data: classes = [], isLoading: classesLoading } = useClasses();
  const { data: sections = [], isLoading: sectionsLoading } = useSections();
  const { data: subjects = [], isLoading: subjectsLoading } = useSubjects();

  const [classDlg, setClassDlg] = useState<{ open: boolean; rec: ClassRow | null }>({ open: false, rec: null });
  const [sectionDlg, setSectionDlg] = useState<{ open: boolean; rec: SectionRow | null }>({ open: false, rec: null });
  const [subjectDlg, setSubjectDlg] = useState<{ open: boolean; rec: SubjectRow | null }>({ open: false, rec: null });
  const [presetDlg, setPresetDlg] = useState(false);

  const classMap = useMemo(
    () => Object.fromEntries(classes.map((c) => [c.id, (lang === "bn" ? c.name_bn : c.name) || c.name])),
    [classes, lang],
  );

  const empty = (loading: boolean, span: number) => (
    <TableRow>
      <TableCell colSpan={span} className="py-10 text-center text-muted-foreground">
        {loading ? t("common.loading") : t("am.noData")}
      </TableCell>
    </TableRow>
  );

  return (
    <div>
      <PageHeader title={t("am.academics")} description={t("am.academicsDesc")} />

      <Tabs defaultValue="classes">
        <TabsList>
          <TabsTrigger value="classes">{t("am.classes")}</TabsTrigger>
          <TabsTrigger value="sections">{t("am.sections")}</TabsTrigger>
          <TabsTrigger value="subjects">{t("am.subjects")}</TabsTrigger>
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
      </Tabs>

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
    </div>
  );
}
