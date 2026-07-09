import { useMemo, useState } from "react";
import { Plus, Search, Pencil } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { EmployeeDialog } from "@/components/admin/EmployeeDialog";
import { DeleteButton } from "@/components/admin/DeleteButton";
import {
  useTeachers,
  useStaff,
  useInvalidateAdmin,
  adminKeys,
  type TeacherRow,
  type StaffRow,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Row = TeacherRow | StaffRow;

export function EmployeeListPage({ kind }: { kind: "teacher" | "staff" }) {
  const { t } = useApp();
  const localized = useLocalized();
  const invalidate = useInvalidateAdmin();
  const isTeacher = kind === "teacher";

  const teachers = useTeachers();
  const staff = useStaff();
  const source = isTeacher ? teachers : staff;
  const rows = (source.data ?? []) as Row[];

  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.full_name, r.full_name_bn, r.employee_code, r.designation, r.department, r.phone]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [rows, query]);

  const refresh = () => invalidate(isTeacher ? adminKeys.teachers : adminKeys.staff);

  return (
    <div>
      <PageHeader
        title={isTeacher ? t("am.teachers") : t("am.staff")}
        description={isTeacher ? t("am.teachersDesc") : t("am.staffDesc")}
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> {isTeacher ? t("am.addTeacher") : t("am.addStaff")}
          </Button>
        }
      />

      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("am.search")}
          className="pl-9"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("am.name")}</TableHead>
              <TableHead>{t("am.employeeCode")}</TableHead>
              <TableHead>{t("am.designation")}</TableHead>
              <TableHead>{t("am.department")}</TableHead>
              <TableHead>{t("am.phone")}</TableHead>
              <TableHead>{t("am.status")}</TableHead>
              <TableHead className="text-right">{t("am.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {source.isLoading ? (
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
              filtered.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-semibold text-foreground">
                    {localized(r, "full_name") || r.full_name}
                  </TableCell>
                  <TableCell>{r.employee_code || "—"}</TableCell>
                  <TableCell>{r.designation || "—"}</TableCell>
                  <TableCell>{r.department || "—"}</TableCell>
                  <TableCell>{r.phone || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={r.status === "active" ? "default" : "secondary"}>
                      {r.status === "active" ? t("am.active") : t("am.inactive")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditing(r);
                        setDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <DeleteButton table={isTeacher ? "teachers" : "staff"} id={r.id} onDeleted={refresh} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <EmployeeDialog
        kind={kind}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        record={editing}
        onSaved={refresh}
      />
    </div>
  );
}
