import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import {
  GraduationCap,
  LogOut,
  Users,
  BookOpen,
  Wallet,
  ClipboardCheck,
  FileBarChart,
  Settings,
  Bell,
  FileDown,

} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useApp, useLocalized } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { ThemeToggle, LanguageToggle } from "@/components/toggles";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  principal: "Principal",
  teacher: "Teacher",
  accountant: "Accountant",
  office_staff: "Office Staff",
  student: "Student",
  guardian: "Guardian",
};

function Dashboard() {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const { user, roles, canManage } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const name = localized(institution, "name") || t("app.name");
  const noRole = roles.length === 0;

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  const tiles: {
    icon: typeof Users;
    label: string;
    color: string;
    to?: string;
    ready?: boolean;
  }[] = [
    { icon: Users, label: "Students & People", color: "bg-primary/10 text-primary", to: "/admin/students", ready: true },
    { icon: BookOpen, label: "Academics & Classes", color: "bg-cyan/15 text-cyan", to: "/admin/academics", ready: true },
    { icon: ClipboardCheck, label: "Attendance", color: "bg-success/15 text-success", to: "/admin/attendance", ready: true },
    { icon: Wallet, label: "Fees & Accounting", color: "bg-primary/10 text-primary", to: "/admin/fees", ready: true },
    { icon: FileBarChart, label: "Exams & Results", color: "bg-cyan/15 text-cyan", to: "/admin/exams", ready: true },
    { icon: Bell, label: "Notices", color: "bg-success/15 text-success", to: "/admin/notices", ready: true },
    { icon: FileDown, label: "Reports & Export", color: "bg-primary/10 text-primary", to: "/admin/reports", ready: true },
    { icon: Settings, label: "Settings", color: "bg-cyan/15 text-cyan", to: "/admin/settings", ready: true },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="truncate font-extrabold text-foreground">{name}</span>
          </Link>
          <div className="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="rounded-2xl bg-gradient-primary p-6 text-primary-foreground shadow-elegant">
          <p className="text-sm text-primary-foreground/80">{t("nav.dashboard")}</p>
          <h1 className="mt-1 text-2xl font-extrabold">
            {user?.user_metadata?.full_name || user?.email}
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {roles.length > 0 ? (
              roles.map((r) => (
                <span
                  key={r}
                  className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold"
                >
                  {roleLabels[r] ?? r}
                </span>
              ))
            ) : (
              <span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
                No role assigned yet
              </span>
            )}
          </div>
        </div>

        {noRole && (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-6">
            <div className="flex items-start gap-3">
              <Settings className="h-6 w-6 text-primary" />
              <div>
                <p className="font-semibold text-foreground">Finish setting up your institution</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  No administrator exists yet. Run the first-time setup to become the Super Admin and
                  configure your institution.
                </p>
                <Button className="mt-4" onClick={() => navigate({ to: "/setup" })}>
                  Go to Setup
                </Button>
              </div>
            </div>
          </div>
        )}

        {canManage && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center gap-3">
              <Settings className="h-6 w-6 text-primary" />
              <div>
                <p className="font-bold text-foreground">Admin Panel</p>
                <p className="text-sm text-muted-foreground">
                  Manage students, teachers, staff and academic structure.
                </p>
              </div>
            </div>
            <Button onClick={() => navigate({ to: "/admin" })}>Open Admin Panel</Button>
          </div>
        )}

        {roles.includes("teacher") && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center gap-3">
              <ClipboardCheck className="h-6 w-6 text-primary" />
              <p className="font-bold text-foreground">{t("tp.title")}</p>
            </div>
            <Button onClick={() => navigate({ to: "/teacher" })}>{t("tp.open")}</Button>
          </div>
        )}

        {roles.some((r) => r === "student" || r === "guardian") && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-6 w-6 text-primary" />
              <div>
                <p className="font-bold text-foreground">{t("pt.title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("pt.results")} · {t("pt.attendance")} · {t("pt.fees")}
                </p>
              </div>
            </div>
            <Button onClick={() => navigate({ to: "/portal" })}>{t("pt.openPortal")}</Button>
          </div>
        )}



        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((tile) => {
            const inner = (
              <>
                <span className={`grid h-12 w-12 place-items-center rounded-xl ${tile.color}`}>
                  <tile.icon className="h-6 w-6" />
                </span>
                <p className="mt-4 font-bold text-foreground">{tile.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tile.ready ? "Manage records" : "Coming soon in the next phase."}
                </p>
              </>
            );
            const cls =
              "block rounded-2xl border border-border bg-card p-6 shadow-card transition-transform hover:-translate-y-1";
            return tile.ready && tile.to && canManage ? (
              <Link key={tile.label} to={tile.to} className={cls}>
                {inner}
              </Link>
            ) : (
              <div key={tile.label} className={cls}>
                {inner}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
