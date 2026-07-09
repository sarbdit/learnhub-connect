import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, UserCog, Briefcase, Library, ArrowRight } from "lucide-react";
import { useApp } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  useStudents,
  useTeachers,
  useStaff,
  useClasses,
} from "@/lib/admin-data";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Overview,
});

function Overview() {
  const { t } = useApp();
  const students = useStudents();
  const teachers = useTeachers();
  const staff = useStaff();
  const classes = useClasses();

  const activeStudents = (students.data ?? []).filter((s) => s.status === "active").length;

  const cards = [
    {
      to: "/admin/students",
      label: t("am.students"),
      icon: Users,
      count: students.data?.length ?? 0,
      sub: `${activeStudents} ${t("am.active")}`,
      color: "bg-primary/10 text-primary",
    },
    {
      to: "/admin/teachers",
      label: t("am.teachers"),
      icon: UserCog,
      count: teachers.data?.length ?? 0,
      sub: undefined as string | undefined,
      color: "bg-cyan/15 text-cyan",
    },
    {
      to: "/admin/staff",
      label: t("am.staff"),
      icon: Briefcase,
      count: staff.data?.length ?? 0,
      sub: undefined as string | undefined,
      color: "bg-success/15 text-success",
    },
    {
      to: "/admin/academics",
      label: t("am.classes"),
      icon: Library,
      count: classes.data?.length ?? 0,
      sub: undefined as string | undefined,
      color: "bg-primary/10 text-primary",
    },
  ] as const;

  return (
    <div>
      <PageHeader title={t("am.overview")} description={t("am.overviewDesc")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="group rounded-2xl border border-border bg-card p-5 shadow-card transition-transform hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${c.color}`}>
                <c.icon className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </div>
            <p className="mt-4 text-3xl font-extrabold text-foreground">{c.count}</p>
            <p className="text-sm font-semibold text-muted-foreground">{c.label}</p>
            {c.sub && <p className="mt-1 text-xs text-muted-foreground">{c.sub}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
