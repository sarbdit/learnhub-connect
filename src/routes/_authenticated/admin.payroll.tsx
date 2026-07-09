import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil } from "lucide-react";
import { useApp } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { SalaryDialog } from "@/components/admin/SalaryDialog";
import {
  useSalaryPayments,
  useTeachers,
  useStaff,
  useInvalidateAdmin,
  adminKeys,
  type SalaryPaymentRow,
} from "@/lib/admin-data";
import { formatMoney, sumBy } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin/payroll")({
  component: PayrollPage,
});

function PayrollPage() {
  const { t } = useApp();
  const invalidate = useInvalidateAdmin();
  const { data: salary = [], isLoading } = useSalaryPayments();
  const { data: teachers = [] } = useTeachers();
  const { data: staff = [] } = useStaff();

  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<SalaryPaymentRow | null>(null);

  const totalPaid = sumBy(salary, (s) => s.amount);
  const refresh = () => invalidate(adminKeys.salary);

  return (
    <div>
      <PageHeader
        title={t("fin.payroll")}
        description={t("fin.payrollDesc")}
        action={
          <Button onClick={() => { setEditing(null); setDialog(true); }}>
            <Plus className="h-4 w-4" /> {t("fin.addSalary")}
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-sm font-semibold text-muted-foreground">{t("fin.totalPaid")}</p>
          <p className="mt-1 text-2xl font-extrabold text-primary">{formatMoney(totalPaid)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-sm font-semibold text-muted-foreground">{t("am.total")}</p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">{salary.length}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("fin.employee")}</TableHead>
              <TableHead>{t("fin.employeeType")}</TableHead>
              <TableHead>{t("fin.month")}</TableHead>
              <TableHead>{t("fin.amount")}</TableHead>
              <TableHead>{t("fin.method")}</TableHead>
              <TableHead>{t("fin.paymentDate")}</TableHead>
              <TableHead className="text-right">{t("am.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">{t("common.loading")}</TableCell></TableRow>
            ) : salary.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">{t("am.noData")}</TableCell></TableRow>
            ) : (
              salary.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-semibold text-foreground">{s.employee_name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{t(s.employee_type === "staff" ? "am.staff" : "am.teachers")}</Badge>
                  </TableCell>
                  <TableCell>{s.month || "—"}</TableCell>
                  <TableCell className="font-semibold">{formatMoney(s.amount)}</TableCell>
                  <TableCell className="capitalize">{s.method}</TableCell>
                  <TableCell>{s.payment_date}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(s); setDialog(true); }}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <DeleteButton table="salary_payments" id={s.id} onDeleted={refresh} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <SalaryDialog
        open={dialog}
        onOpenChange={setDialog}
        salary={editing}
        teachers={teachers}
        staff={staff}
        onSaved={refresh}
      />
    </div>
  );
}
