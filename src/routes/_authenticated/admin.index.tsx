import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, UserCog, Briefcase, Library, ArrowRight, Wallet, CalendarCheck, AlertTriangle } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { formatMoney, sumBy } from "@/lib/format";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  useStudents,
  useTeachers,
  useStaff,
  useClasses,
  useFeePayments,
  useTransactions,
  useAttendanceByDate,
} from "@/lib/admin-data";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Overview,
});

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function Overview() {
  const { t, lang } = useApp();
  const students = useStudents();
  const teachers = useTeachers();
  const staff = useStaff();
  const classes = useClasses();
  const payments = useFeePayments();
  const transactions = useTransactions();
  const attendance = useAttendanceByDate(todayIso());

  const studentRows = students.data ?? [];
  const classRows = classes.data ?? [];
  const paymentRows = payments.data ?? [];
  const txnRows = transactions.data ?? [];
  const attendanceRows = attendance.data ?? [];

  const activeStudents = studentRows.filter((s) => s.status === "active").length;

  // ---- Finance stat cards ----
  const today = todayIso();
  const month = today.slice(0, 7);
  const monthlyCollection = sumBy(
    paymentRows.filter((p) => (p.payment_date ?? "").slice(0, 7) === month),
    (p) => p.paid_amount,
  );
  const todayCollection = sumBy(
    paymentRows.filter((p) => p.payment_date === today),
    (p) => p.paid_amount,
  );
  const totalDue = paymentRows.reduce((acc, p) => {
    const due = (Number(p.amount) || 0) - (Number(p.discount) || 0) - (Number(p.paid_amount) || 0);
    return acc + Math.max(0, due);
  }, 0);

  const cards = [
    { to: "/admin/students", label: t("am.students"), icon: Users, count: String(studentRows.length), sub: `${activeStudents} ${t("am.active")}`, color: "bg-primary/10 text-primary" },
    { to: "/admin/teachers", label: t("am.teachers"), icon: UserCog, count: String(teachers.data?.length ?? 0), sub: undefined, color: "bg-cyan/15 text-cyan" },
    { to: "/admin/staff", label: t("am.staff"), icon: Briefcase, count: String(staff.data?.length ?? 0), sub: undefined, color: "bg-success/15 text-success" },
    { to: "/admin/academics", label: t("am.classes"), icon: Library, count: String(classRows.length), sub: undefined, color: "bg-primary/10 text-primary" },
    { to: "/admin/fees", label: t("am.monthlyCollection"), icon: Wallet, count: formatMoney(monthlyCollection), sub: `${t("am.todayCollection")}: ${formatMoney(todayCollection)}`, color: "bg-success/15 text-success" },
    { to: "/admin/fees", label: t("am.totalDueShort"), icon: AlertTriangle, count: formatMoney(totalDue), sub: undefined, color: "bg-destructive/10 text-destructive" },
  ] as const;

  // ---- Gender chart ----
  const genderData = useMemo(() => {
    const counts = { male: 0, female: 0, other: 0 };
    for (const s of studentRows) {
      const g = (s.gender ?? "").toLowerCase();
      if (g === "male" || g === "ছেলে") counts.male++;
      else if (g === "female" || g === "মেয়ে") counts.female++;
      else counts.other++;
    }
    return [
      { key: "male", label: t("am.male"), value: counts.male },
      { key: "female", label: t("am.female"), value: counts.female },
      { key: "other", label: t("am.other"), value: counts.other },
    ].filter((d) => d.value > 0);
  }, [studentRows, t]);

  // ---- Class-wise chart ----
  const classData = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of studentRows) {
      if (!s.class_id) continue;
      map.set(s.class_id, (map.get(s.class_id) ?? 0) + 1);
    }
    return classRows
      .map((c) => ({ label: (lang === "bn" ? c.name_bn : c.name) || c.name, value: map.get(c.id) ?? 0 }))
      .filter((d) => d.value > 0);
  }, [studentRows, classRows, lang]);

  // ---- Monthly fee collection (last 6 months) ----
  const feeData = useMemo(() => {
    const months: { key: string; label: string; value: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", { month: "short" });
      months.push({ key, label, value: 0 });
    }
    for (const p of paymentRows) {
      const key = (p.payment_date ?? "").slice(0, 7);
      const m = months.find((x) => x.key === key);
      if (m) m.value += Number(p.paid_amount) || 0;
    }
    return months;
  }, [paymentRows, lang]);

  // ---- Income vs Expense ----
  const financeData = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const x of txnRows) {
      const amt = Number(x.amount) || 0;
      if (x.type === "income") income += amt;
      else if (x.type === "expense") expense += amt;
    }
    // include fee collection as income context
    return [
      { label: t("am.income"), value: income, fill: "var(--chart-4)" },
      { label: t("am.expense"), value: expense, fill: "var(--chart-5)" },
    ];
  }, [txnRows, t]);

  // ---- Today's attendance ----
  const attData = useMemo(() => {
    const counts = { present: 0, absent: 0, late: 0 };
    for (const a of attendanceRows) {
      const st = (a.status ?? "").toLowerCase();
      if (st === "present") counts.present++;
      else if (st === "late") counts.late++;
      else if (st === "absent") counts.absent++;
    }
    return [
      { key: "present", label: t("am.present"), value: counts.present },
      { key: "late", label: t("am.late"), value: counts.late },
      { key: "absent", label: t("am.absent"), value: counts.absent },
    ].filter((d) => d.value > 0);
  }, [attendanceRows, t]);

  const barConfig = { value: { label: t("am.students2"), color: "var(--chart-1)" } } satisfies ChartConfig;
  const feeConfig = { value: { label: t("am.monthlyCollection"), color: "var(--chart-2)" } } satisfies ChartConfig;
  const finConfig = { value: { label: t("am.analytics") } } satisfies ChartConfig;

  return (
    <div>
      <PageHeader title={t("am.overview")} description={t("am.overviewDesc")} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c, i) => (
          <Link
            key={`${c.to}-${i}`}
            to={c.to}
            className="group rounded-2xl border border-border bg-card p-5 shadow-card transition-transform hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${c.color}`}>
                <c.icon className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </div>
            <p className="mt-4 text-2xl font-extrabold text-foreground">{c.count}</p>
            <p className="text-sm font-semibold text-muted-foreground">{c.label}</p>
            {c.sub && <p className="mt-1 text-xs text-muted-foreground">{c.sub}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ChartCard title={t("am.genderChart")}>
          {genderData.length === 0 ? (
            <EmptyChart label={t("am.noData")} />
          ) : (
            <ChartContainer config={barConfig} className="mx-auto aspect-square max-h-[280px]">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="label" />} />
                <Pie data={genderData} dataKey="value" nameKey="label" innerRadius={55} strokeWidth={4}>
                  {genderData.map((d, i) => (
                    <Cell key={d.key} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
          )}
          <Legend items={genderData.map((d, i) => ({ label: d.label, value: d.value, color: CHART_COLORS[i % CHART_COLORS.length] }))} />
        </ChartCard>

        <ChartCard title={t("am.attendanceChart")}>
          {attData.length === 0 ? (
            <EmptyChart label={t("am.noData")} />
          ) : (
            <ChartContainer config={barConfig} className="mx-auto aspect-square max-h-[280px]">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="label" />} />
                <Pie data={attData} dataKey="value" nameKey="label" innerRadius={55} strokeWidth={4}>
                  {attData.map((d) => (
                    <Cell
                      key={d.key}
                      fill={d.key === "present" ? "var(--chart-4)" : d.key === "late" ? "var(--chart-3)" : "var(--chart-5)"}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
          )}
          <Legend
            items={attData.map((d) => ({
              label: d.label,
              value: d.value,
              color: d.key === "present" ? "var(--chart-4)" : d.key === "late" ? "var(--chart-3)" : "var(--chart-5)",
            }))}
          />
        </ChartCard>

        <ChartCard title={t("am.classChart")}>
          {classData.length === 0 ? (
            <EmptyChart label={t("am.noData")} />
          ) : (
            <ChartContainer config={barConfig} className="aspect-auto h-[280px] w-full">
              <BarChart data={classData} margin={{ left: -10, right: 10 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent nameKey="label" />} />
                <Bar dataKey="value" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          )}
        </ChartCard>

        <ChartCard title={t("am.feeChart")}>
          <ChartContainer config={feeConfig} className="aspect-auto h-[280px] w-full">
            <BarChart data={feeData} margin={{ left: 0, right: 10 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} width={60} tickFormatter={(v) => `৳${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
              <ChartTooltip content={<ChartTooltipContent nameKey="label" formatter={(v) => formatMoney(Number(v))} />} />
              <Bar dataKey="value" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard title={t("am.financeChart")} className="lg:col-span-2">
          {financeData.every((d) => d.value === 0) ? (
            <EmptyChart label={t("am.noData")} />
          ) : (
            <ChartContainer config={finConfig} className="aspect-auto h-[240px] w-full">
              <BarChart data={financeData} layout="vertical" margin={{ left: 10, right: 30 }}>
                <CartesianGrid horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} tickFormatter={(v) => `৳${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
                <YAxis type="category" dataKey="label" tickLine={false} axisLine={false} width={70} />
                <ChartTooltip content={<ChartTooltipContent nameKey="label" formatter={(v) => formatMoney(Number(v))} />} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {financeData.map((d) => (
                    <Cell key={d.label} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-5 shadow-card ${className ?? ""}`}>
      <h3 className="mb-4 text-base font-bold text-foreground">{title}</h3>
      {children}
    </div>
  );
}

function EmptyChart({ label }: { label: string }) {
  return <div className="grid h-[220px] place-items-center text-sm text-muted-foreground">{label}</div>;
}

function Legend({ items }: { items: { label: string; value: number; color: string }[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2">
      {items.map((it) => (
        <span key={it.label} className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="h-3 w-3 rounded-sm" style={{ background: it.color }} />
          {it.label}: <b className="text-foreground">{it.value}</b>
        </span>
      ))}
    </div>
  );
}
