import { type ReactNode, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserCog,
  Briefcase,
  Library,
  LogOut,
  Menu,
  ShieldAlert,
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  Wallet,
  BadgeDollarSign,
  Landmark,
  FileBarChart,
  ClipboardList,
  Trophy,
  Bell,
  MessageSquare,
  FileDown,
  Settings,
  Globe,
  Printer,
  LifeBuoy,
  History,


} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp, useLocalized } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle, LanguageToggle } from "@/components/toggles";

type Perm = "manage" | "finance" | "attendance" | "always";

const NAV = [
  { to: "/admin", key: "am.overview", icon: LayoutDashboard, exact: true, perm: "always" },
  { to: "/admin/students", key: "am.students", icon: Users, exact: false, perm: "manage" },
  { to: "/admin/admissions", key: "adm.title", icon: ClipboardList, exact: false, perm: "manage" },
  { to: "/admin/teachers", key: "am.teachers", icon: UserCog, exact: false, perm: "manage" },
  { to: "/admin/staff", key: "am.staff", icon: Briefcase, exact: false, perm: "manage" },
  { to: "/admin/academics", key: "am.academics", icon: Library, exact: false, perm: "manage" },
  { to: "/admin/attendance", key: "att.title", icon: CalendarCheck, exact: false, perm: "attendance" },
  { to: "/admin/employee-attendance", key: "eatt.title", icon: CalendarDays, exact: false, perm: "manage" },
  { to: "/admin/exams", key: "ex.title", icon: FileBarChart, exact: false, perm: "manage" },
  { to: "/admin/marks", key: "ex.marks", icon: ClipboardList, exact: false, perm: "attendance" },
  { to: "/admin/results", key: "ex.results", icon: Trophy, exact: false, perm: "attendance" },
  { to: "/admin/notices", key: "nm.title", icon: Bell, exact: false, perm: "attendance" },
  { to: "/admin/notifications", key: "nt.title", icon: MessageSquare, exact: false, perm: "attendance" },

  { to: "/admin/fees", key: "fin.fees", icon: Wallet, exact: false, perm: "finance" },
  { to: "/admin/payroll", key: "fin.payroll", icon: BadgeDollarSign, exact: false, perm: "finance" },
  { to: "/admin/accounts", key: "fin.accounts", icon: Landmark, exact: false, perm: "finance" },
  { to: "/admin/reports", key: "rp.title", icon: FileDown, exact: false, perm: "manage" },
  { to: "/admin/documents", key: "doc.nav", icon: Printer, exact: false, perm: "manage" },
  { to: "/admin/website", key: "wc.title", icon: Globe, exact: false, perm: "manage" },
  { to: "/admin/complaints", key: "cp.title", icon: LifeBuoy, exact: false, perm: "manage" },
  { to: "/admin/activity", key: "al.title", icon: History, exact: false, perm: "manage" },
  { to: "/admin/settings", key: "st.title", icon: Settings, exact: false, perm: "manage" },
] as const satisfies readonly {
  to: string;
  key: string;
  icon: typeof Users;
  exact: boolean;
  perm: Perm;
}[];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useApp();
  const { canManage, canManageFinance, canRecordAttendance } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const allow = (perm: Perm) =>
    perm === "always" ||
    (perm === "manage" && canManage) ||
    (perm === "finance" && canManageFinance) ||
    (perm === "attendance" && canRecordAttendance);
  return (
    <nav className="flex flex-col gap-1 p-3">
      {NAV.filter((item) => allow(item.perm)).map((item) => {
        const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <item.icon className="h-4.5 w-4.5" />
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { t, institution } = useApp();
  const localized = useLocalized();
  const { canManage, canManageFinance, canRecordAttendance, loading } = useAuth();
  const hasAccess = canManage || canManageFinance || canRecordAttendance;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const name = localized(institution, "name") || t("app.name");

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-muted/30 text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="grid min-h-screen place-items-center bg-muted/30 px-4">
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-card">
          <ShieldAlert className="mx-auto h-12 w-12 text-destructive" />
          <h1 className="mt-4 text-xl font-extrabold text-foreground">{t("am.noAccessTitle")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("am.noAccessBody")}</p>
          <Button className="mt-6" onClick={() => navigate({ to: "/dashboard" })}>
            <ArrowLeft className="h-4 w-4" /> {t("am.backToDashboard")}
          </Button>
        </div>
      </div>
    );
  }

  const brand = (
    <Link to="/admin" className="flex items-center gap-2 px-4 py-4">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-primary text-primary-foreground">
        <GraduationCap className="h-5 w-5" />
      </span>
      <span className="truncate font-extrabold text-foreground">{name}</span>
    </Link>
  );

  return (
    <div className="flex min-h-screen w-full bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        {brand}
        <NavLinks />
        <div className="mt-auto p-3">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4.5 w-4.5" /> {t("am.backToDashboard")}
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                {brand}
                <NavLinks onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
            <span className="font-bold text-foreground lg:hidden">{name}</span>
          </div>
          <div className="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={() => void handleSignOut()}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
