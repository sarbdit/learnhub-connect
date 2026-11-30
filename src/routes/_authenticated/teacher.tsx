import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, ClipboardList, Bell, GraduationCap, LogOut, Trophy, CalendarDays } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp, useLocalized } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { ThemeToggle, LanguageToggle } from "@/components/toggles";

export const Route = createFileRoute("/_authenticated/teacher")({
  head: () => ({ meta: [{ title: "শিক্ষক প্যানেল — Smart Edu Manager" }] }),
  component: TeacherPanel,
});

const DAY_KEYS = ["ac.d0", "ac.d1", "ac.d2", "ac.d3", "ac.d4", "ac.d5", "ac.d6"];

function TeacherPanel() {
  const { t, lang, institution } = useApp();
  const localized = useLocalized();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const today = new Date().getDay();

  const { data: teacher } = useQuery({
    queryKey: ["teacher-panel", "me", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("teachers").select("*").eq("user_id", user!.id).maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: slots = [] } = useQuery({
    queryKey: ["teacher-panel", "slots", teacher?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("routine_slots")
        .select("*, classes(name, name_bn), subjects(name, name_bn), sections(name)")
        .eq("teacher_id", teacher!.id)
        .order("day_of_week")
        .order("period_no");
      return data ?? [];
    },
    enabled: !!teacher?.id,
  });

  const { data: notices = [] } = useQuery({
    queryKey: ["teacher-panel", "notices"],
    queryFn: async () => {
      const { data } = await supabase.from("notices").select("*").eq("is_published", true).order("publish_date", { ascending: false }).limit(10);
      return data ?? [];
    },
  });

  const todaySlots = slots.filter((s) => s.day_of_week === today);
  const pick = (o: { name: string; name_bn?: string | null } | null | undefined) => (o ? (lang === "bn" ? o.name_bn : o.name) || o.name : "—");

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  const actions = [
    { to: "/admin/attendance", icon: CalendarCheck, label: t("att.title") },
    { to: "/admin/marks", icon: ClipboardList, label: t("ex.marks") },
    { to: "/admin/results", icon: Trophy, label: t("ex.results") },
    { to: "/admin/notices", icon: Bell, label: t("nm.title") },
  ] as const;

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-primary text-primary-foreground"><GraduationCap className="h-4 w-4" /></span>
            <span className="truncate font-extrabold text-foreground">{localized(institution, "name") || t("app.name")}</span>
          </Link>
          <div className="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={() => void signOut()} aria-label="Sign out"><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">
        <div className="rounded-2xl bg-gradient-primary p-5 text-primary-foreground shadow-elegant">
          <p className="text-sm text-primary-foreground/80">{t("tp.title")}</p>
          <h1 className="mt-1 text-xl font-extrabold">{teacher ? localized(teacher, "full_name") || teacher.full_name : user?.email}</h1>
          {teacher?.designation && <p className="text-sm text-primary-foreground/80">{teacher.designation}</p>}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {actions.map((a) => (
            <Link key={a.to} to={a.to} className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-5 text-center shadow-card transition-transform hover:-translate-y-0.5">
              <a.icon className="h-7 w-7 text-primary" />
              <span className="text-sm font-bold text-foreground">{a.label}</span>
            </Link>
          ))}
        </div>

        <section className="mt-6">
          <h2 className="mb-2 flex items-center gap-2 font-bold text-foreground"><CalendarDays className="h-5 w-5 text-primary" /> {t("tp.today")} ({t(DAY_KEYS[today])})</h2>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-card">
            {!teacher ? (
              <p className="p-5 text-sm text-muted-foreground">{t("tp.notLinked")}</p>
            ) : todaySlots.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">{t("tp.noClass")}</p>
            ) : (
              todaySlots.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold text-foreground">{pick(s.subjects)}</p>
                    <p className="text-xs text-muted-foreground">{pick(s.classes)}{s.sections ? ` · ${s.sections.name}` : ""}{s.room ? ` · ${s.room}` : ""}</p>
                  </div>
                  <span className="text-sm font-bold text-primary">{s.period_no}{s.start_time ? ` · ${s.start_time}` : ""}</span>
                </div>
              ))
            )}
          </div>
        </section>

        {slots.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-2 font-bold text-foreground">{t("tp.week")}</h2>
            <div className="divide-y divide-border rounded-2xl border border-border bg-card text-sm shadow-card">
              {slots.map((s) => (
                <div key={s.id} className="flex justify-between p-3">
                  <span>{t(DAY_KEYS[s.day_of_week])} · {s.period_no}</span>
                  <span className="text-muted-foreground">{pick(s.subjects)} — {pick(s.classes)}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-6">
          <h2 className="mb-2 flex items-center gap-2 font-bold text-foreground"><Bell className="h-5 w-5 text-primary" /> {t("pt.notices")}</h2>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-card">
            {notices.length === 0 ? <p className="p-5 text-sm text-muted-foreground">{t("am.noData")}</p> : notices.map((n) => (
              <div key={n.id} className="p-4">
                <p className="font-semibold text-foreground">{(lang === "bn" ? n.title_bn : n.title) || n.title}</p>
                <p className="text-xs text-muted-foreground">{n.publish_date}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
