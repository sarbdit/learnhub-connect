import { useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  GraduationCap,
  LogOut,
  User,
  CalendarCheck,
  Wallet,
  FileBarChart,
  Bell,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp, useLocalized } from "@/lib/app-settings";
import { useAuth } from "@/hooks/use-auth";
import { formatMoney, sumBy } from "@/lib/format";
import { gradeFor, type GradeScaleRow } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle, LanguageToggle } from "@/components/toggles";

export const Route = createFileRoute("/_authenticated/portal")({
  component: PortalPage,
});

function StatCard({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <p className={`mt-1 text-2xl font-extrabold ${tone ?? "text-foreground"}`}>{value}</p>
    </div>
  );
}

function PortalPage() {
  const { t, lang, institution } = useApp();
  const localized = useLocalized();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const instName = localized(institution, "name") || t("app.name");

  const { data: student, isLoading } = useQuery({
    queryKey: ["portal", "student", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const studentId = student?.id;

  const { data: attendance = [] } = useQuery({
    queryKey: ["portal", "attendance", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("attendance")
        .select("*")
        .eq("student_id", studentId!)
        .order("date", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
  });

  const { data: fees = [] } = useQuery({
    queryKey: ["portal", "fees", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fee_payments")
        .select("*")
        .eq("student_id", studentId!)
        .order("payment_date", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
  });

  const { data: results = [] } = useQuery({
    queryKey: ["portal", "results", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exam_results")
        .select("*, exams(name, name_bn), subjects(name, name_bn, pass_marks)")
        .eq("student_id", studentId!);
      if (error) throw error;
      return data;
    },
    enabled: !!studentId,
  });

  const { data: gradeScale = [] } = useQuery({
    queryKey: ["portal", "grade_scale"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("grade_scale")
        .select("*")
        .order("min_percent", { ascending: false });
      if (error) throw error;
      return (data ?? []) as GradeScaleRow[];
    },
    enabled: !!studentId,
  });

  const { data: notices = [] } = useQuery({
    queryKey: ["portal", "notices"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notices")
        .select("*")
        .eq("is_published", true)
        .order("publish_date", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
  });

  const attStats = useMemo(() => {
    let present = 0, absent = 0, late = 0;
    for (const a of attendance) {
      if (a.status === "present") present++;
      else if (a.status === "absent") absent++;
      else late++;
    }
    const total = attendance.length;
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { present, absent, late, total, rate };
  }, [attendance]);

  const totalPaid = sumBy(fees, (f) => f.paid_amount);
  const totalDue = sumBy(fees, (f) => (Number(f.amount) || 0) - (Number(f.discount) || 0) - (Number(f.paid_amount) || 0));

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="truncate font-extrabold text-foreground">{instName}</span>
          </Link>
          <div className="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={() => void handleSignOut()}>
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {isLoading ? (
          <div className="py-20 text-center text-muted-foreground">{t("common.loading")}</div>
        ) : !student ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <User className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-4 font-semibold text-foreground">{t("pt.title")}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t("pt.notLinked")}</p>
            <Button className="mt-6" variant="outline" onClick={() => navigate({ to: "/dashboard" })}>
              {t("am.backToDashboard")}
            </Button>
          </div>
        ) : (
          <>
            <div className="rounded-2xl bg-gradient-primary p-6 text-primary-foreground shadow-elegant">
              <p className="text-sm text-primary-foreground/80">{t("pt.welcome")}</p>
              <h1 className="mt-1 text-2xl font-extrabold">
                {(lang === "bn" ? student.full_name_bn : student.full_name) || student.full_name}
              </h1>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                {student.student_code && (
                  <span className="rounded-full bg-primary-foreground/15 px-3 py-1">{t("pt.studentId")}: {student.student_code}</span>
                )}
                {student.roll && (
                  <span className="rounded-full bg-primary-foreground/15 px-3 py-1">{t("pt.roll")}: {student.roll}</span>
                )}
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              <StatCard label={t("pt.attendanceRate")} value={`${attStats.rate}%`} tone="text-primary" />
              <StatCard label={t("pt.present")} value={`${attStats.present} ${t("pt.days")}`} tone="text-success" />
              <StatCard label={t("pt.totalPaid")} value={formatMoney(totalPaid)} tone="text-success" />
              <StatCard label={t("pt.totalDue")} value={formatMoney(Math.max(0, totalDue))} tone={totalDue > 0 ? "text-destructive" : undefined} />
            </div>

            <Tabs defaultValue="results" className="mt-8">
              <TabsList>
                <TabsTrigger value="results"><FileBarChart className="h-4 w-4" /> {t("pt.results")}</TabsTrigger>
                <TabsTrigger value="attendance"><CalendarCheck className="h-4 w-4" /> {t("pt.attendance")}</TabsTrigger>
                <TabsTrigger value="fees"><Wallet className="h-4 w-4" /> {t("pt.fees")}</TabsTrigger>
                <TabsTrigger value="notices"><Bell className="h-4 w-4" /> {t("pt.notices")}</TabsTrigger>
              </TabsList>

              <TabsContent value="results">
                <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-card">
                  {results.length === 0 ? (
                    <p className="py-10 text-center text-muted-foreground">{t("pt.noResults")}</p>
                  ) : (
                    results.map((r) => {
                      const pass = r.subjects?.pass_marks ?? 33;
                      const failed = r.is_absent || (Number(r.marks_obtained) || 0) < pass;
                      const percent = r.full_marks > 0 ? ((Number(r.marks_obtained) || 0) / Number(r.full_marks)) * 100 : 0;
                      const band = failed ? null : gradeFor(percent, gradeScale);
                      return (
                        <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                          <div>
                            <p className="font-semibold text-foreground">
                              {(lang === "bn" ? r.subjects?.name_bn : r.subjects?.name) || r.subjects?.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {(lang === "bn" ? r.exams?.name_bn : r.exams?.name) || r.exams?.name}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold">{r.is_absent ? t("ex.absent") : `${r.marks_obtained} / ${r.full_marks}`}</span>
                            <Badge variant={failed ? "destructive" : "default"}>{failed ? "F" : band?.letter ?? "—"}</Badge>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </TabsContent>

              <TabsContent value="attendance">
                <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-card">
                  {attendance.length === 0 ? (
                    <p className="py-10 text-center text-muted-foreground">{t("pt.noAttendance")}</p>
                  ) : (
                    attendance.slice(0, 40).map((a) => (
                      <div key={a.id} className="flex items-center justify-between p-4">
                        <span className="text-sm font-medium text-foreground">{a.date}</span>
                        <Badge variant={a.status === "present" ? "default" : a.status === "late" ? "secondary" : "destructive"}>
                          {t(a.status === "present" ? "pt.present" : a.status === "late" ? "pt.late" : "pt.absent")}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="fees">
                <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-card">
                  {fees.length === 0 ? (
                    <p className="py-10 text-center text-muted-foreground">{t("pt.noFees")}</p>
                  ) : (
                    fees.map((f) => (
                      <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                        <div>
                          <p className="font-semibold text-foreground">{f.title}</p>
                          <p className="text-sm text-muted-foreground">{f.month || f.payment_date}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold">{formatMoney(f.paid_amount)}</span>
                          <Badge variant={f.status === "paid" ? "default" : f.status === "partial" ? "secondary" : "destructive"}>
                            {t(`fin.${f.status}`)}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="notices">
                <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-card">
                  {notices.length === 0 ? (
                    <p className="py-10 text-center text-muted-foreground">{t("am.noData")}</p>
                  ) : (
                    notices.map((n) => (
                      <div key={n.id} className="p-4">
                        <p className="font-semibold text-foreground">{(lang === "bn" ? n.title_bn : n.title) || n.title}</p>
                        <p className="text-xs text-muted-foreground">{n.publish_date}</p>
                        {(n.content || n.content_bn) && (
                          <p className="mt-1 text-sm text-muted-foreground">{(lang === "bn" ? n.content_bn : n.content) || n.content}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
    </div>
  );
}
