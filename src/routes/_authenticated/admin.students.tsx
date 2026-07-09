import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, Pencil } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { StudentDialog } from "@/components/admin/StudentDialog";
import { DeleteButton } from "@/components/admin/DeleteButton";
import {
  useStudents,
  useClasses,
  useSections,
  useInvalidateAdmin,
  adminKeys,
  type StudentRow,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export const Route = createFileRoute("/_authenticated/admin/students")({
  component: StudentsPage,
});

function StudentsPage() {
  const { t, lang } = useApp();
  const localized = useLocalized();
  const invalidate = useInvalidateAdmin();
  const { data: students = [], isLoading } = useStudents();
  const { data: classes = [] } = useClasses();
  const { data: sections = [] } = useSections();

  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StudentRow | null>(null);

  const classMap = useMemo(
    () => Object.fromEntries(classes.map((c) => [c.id, (lang === "bn" ? c.name_bn : c.name) || c.name])),
    [classes, lang],
  );
  const sectionMap = useMemo(
    () => Object.fromEntries(sections.map((s) => [s.id, s.name])),
    [sections],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (classFilter !== "all" && s.class_id !== classFilter) return false;
      if (!q) return true;
      return [s.full_name, s.full_name_bn, s.student_code, s.roll, s.guardian_name, s.phone]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [students, query, classFilter]);

  const openAdd = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (s: StudentRow) => {
    setEditing(s);
    setDialogOpen(true);
  };
  const refresh = () => invalidate(adminKeys.students);

  return (
    <div>
      <PageHeader
        title={t("am.students")}
        description={t("am.studentsDesc")}
        action={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" /> {t("am.addStudent")}
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("am.search")}
            className="pl-9"
          />
        </div>
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("am.allClasses")}</SelectItem>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {(lang === "bn" ? c.name_bn : c.name) || c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("am.name")}</TableHead>
              <TableHead>{t("am.studentCode")}</TableHead>
              <TableHead>{t("am.class")}</TableHead>
              <TableHead>{t("am.roll")}</TableHead>
              <TableHead>{t("am.guardianName")}</TableHead>
              <TableHead>{t("am.status")}</TableHead>
              <TableHead className="text-right">{t("am.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  {t("common.loading")}
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  {t("am.noData")}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-semibold text-foreground">
                    {localized(s, "full_name") || s.full_name}
                  </TableCell>
                  <TableCell>{s.student_code || "—"}</TableCell>
                  <TableCell>
                    {s.class_id ? classMap[s.class_id] : t("am.noClass")}
                    {s.section_id ? ` (${sectionMap[s.section_id] ?? ""})` : ""}
                  </TableCell>
                  <TableCell>{s.roll || "—"}</TableCell>
                  <TableCell>{s.guardian_name || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={s.status === "active" ? "default" : "secondary"}>
                      {s.status === "active" ? t("am.active") : t("am.inactive")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(s)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <DeleteButton table="students" id={s.id} onDeleted={refresh} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <StudentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        student={editing}
        classes={classes}
        sections={sections}
        onSaved={refresh}
      />
    </div>
  );
}
