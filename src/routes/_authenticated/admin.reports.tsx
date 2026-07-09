import { Link, createFileRoute } from "@tanstack/react-router";
import { Download, FileSpreadsheet, IdCard } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { downloadCsv, type CsvColumn } from "@/lib/csv";
import {
  useStudents,
  useTeachers,
  useStaff,
  useFeePayments,
  useSalaryPayments,
  useTransactions,
  useClasses,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/reports")({
  component: ReportsPage,
});

function ReportsPage() {
  const { t, lang } = useApp();
  const students = useStudents();
  const teachers = useTeachers();
  const staff = useStaff();
  const feePayments = useFeePayments();
  const salaries = useSalaryPayments();
  const transactions = useTransactions();
  const classes = useClasses();

  const classMap = Object.fromEntries(
    (classes.data ?? []).map((c) => [c.id, (lang === "bn" ? c.name_bn : c.name) || c.name]),
  );

  const exportOr = <T,>(rows: T[] | undefined, name: string, cols: CsvColumn<T>[]) => {
    if (!rows || rows.length === 0) {
      toast.error(t("am.noData"));
      return;
    }
    downloadCsv(`${name}-${new Date().toISOString().slice(0, 10)}`, rows, cols);
  };

  const reports = [
    {
      label: t("rp.students"),
      count: students.data?.length ?? 0,
      run: () =>
        exportOr(students.data, "students", [
          { header: "ID", pick: (r) => r.student_code },
          { header: "Roll", pick: (r) => r.roll },
          { header: "Name", pick: (r) => r.full_name },
          { header: "Name (BN)", pick: (r) => r.full_name_bn },
          { header: "Class", pick: (r) => classMap[r.class_id ?? ""] ?? "" },
          { header: "Gender", pick: (r) => r.gender },
          { header: "Phone", pick: (r) => r.phone },
          { header: "Guardian", pick: (r) => r.guardian_name },
          { header: "Guardian Phone", pick: (r) => r.guardian_phone },
          { header: "Status", pick: (r) => r.status },
        ]),
    },
    {
      label: t("rp.teachers"),
      count: teachers.data?.length ?? 0,
      run: () =>
        exportOr(teachers.data, "teachers", [
          { header: "Name", pick: (r) => r.full_name },
          { header: "Designation", pick: (r) => r.designation },
          { header: "Phone", pick: (r) => r.phone },
          { header: "Email", pick: (r) => r.email },
          { header: "Status", pick: (r) => r.status },
        ]),
    },
    {
      label: t("rp.staff"),
      count: staff.data?.length ?? 0,
      run: () =>
        exportOr(staff.data, "staff", [
          { header: "Name", pick: (r) => r.full_name },
          { header: "Designation", pick: (r) => r.designation },
          { header: "Phone", pick: (r) => r.phone },
          { header: "Status", pick: (r) => r.status },
        ]),
    },
    {
      label: t("rp.feePayments"),
      count: feePayments.data?.length ?? 0,
      run: () =>
        exportOr(feePayments.data, "fee-payments", [
          { header: "Date", pick: (r) => r.payment_date },
          { header: "Amount", pick: (r) => r.amount },
          { header: "Discount", pick: (r) => r.discount },
          { header: "Paid", pick: (r) => r.paid_amount },
          { header: "Method", pick: (r) => r.method },
          { header: "Status", pick: (r) => r.status },
          { header: "Receipt", pick: (r) => r.receipt_no },
        ]),
    },
    {
      label: t("rp.salaries"),
      count: salaries.data?.length ?? 0,
      run: () =>
        exportOr(salaries.data, "salaries", [
          { header: "Date", pick: (r) => r.payment_date },
          { header: "Month", pick: (r) => r.month },
          { header: "Amount", pick: (r) => r.amount },
          { header: "Method", pick: (r) => r.method },
        ]),
    },
    {
      label: t("rp.transactions"),
      count: transactions.data?.length ?? 0,
      run: () =>
        exportOr(transactions.data, "transactions", [
          { header: "Date", pick: (r) => r.date },
          { header: "Type", pick: (r) => r.type },
          { header: "Category", pick: (r) => r.category },
          { header: "Title", pick: (r) => r.title },
          { header: "Amount", pick: (r) => r.amount },
        ]),
    },
  ];

  return (
    <div>
      <PageHeader title={t("rp.title")} description={t("rp.desc")} />

      <Link
        to="/admin/idcards"
        className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card transition-transform hover:-translate-y-1"
      >
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
            <IdCard className="h-5 w-5" />
          </span>
          <div>
            <p className="font-bold text-foreground">{t("rp.idCards")}</p>
            <p className="text-sm text-muted-foreground">{t("rp.idCardsDesc")}</p>
          </div>
        </div>
        <span className="text-sm font-semibold text-primary">{t("rp.print")} →</span>
      </Link>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((r) => (
          <div key={r.label} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan/15 text-cyan">
                <FileSpreadsheet className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-foreground">{r.label}</p>
                <p className="text-xs text-muted-foreground">
                  {r.count} {t("rp.records")}
                </p>
              </div>
            </div>
            <Button variant="outline" className="mt-4 w-full" onClick={r.run} disabled={r.count === 0}>
              <Download className="h-4 w-4" /> {t("rp.exportCsv")}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
