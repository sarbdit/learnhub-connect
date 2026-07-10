import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { MessageCircle, Send, Copy, Check, Download, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  useStudents,
  useClasses,
  useFeePayments,
  useAttendanceByDate,
  useExams,
  useExamResults,
  useSubjects,
  useGradeScale,
  useNotices,
  gradeFor,
  type StudentRow,
} from "@/lib/admin-data";
import {
  useNotificationTemplates,
  useNotificationLogs,
  useNotificationPreferences,
  notificationKeys,
  renderTemplate,
  whatsappLink,
  indexPreferences,
  isChannelEnabled,
  TRIGGER_KEYS,
  TEMPLATE_PLACEHOLDERS,
  type TriggerKey,
  type Channel,
  type NotificationTemplate,
} from "@/lib/notifications";
import { sendBulkSms } from "@/lib/sms.functions";
import { formatMoney } from "@/lib/format";
import { downloadCsv } from "@/lib/csv";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/admin/notifications")({
  component: NotificationsPage,
});

type Recipient = {
  id: string;
  studentId: string | null;
  name: string;
  phone: string;
  message: string;
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function NotificationsPage() {
  const { t, lang, institution } = useApp();
  const localized = useLocalized();
  const qc = useQueryClient();

  const { data: students = [] } = useStudents();
  const { data: classes = [] } = useClasses();
  const { data: payments = [] } = useFeePayments();
  const { data: exams = [] } = useExams();
  const { data: subjects = [] } = useSubjects();
  const { data: gradeScale = [] } = useGradeScale();
  const { data: notices = [] } = useNotices();
  const { data: templates = [] } = useNotificationTemplates();
  const { data: preferences = [] } = useNotificationPreferences();
  const prefIndex = useMemo(() => indexPreferences(preferences), [preferences]);

  const [trigger, setTrigger] = useState<TriggerKey>("fee_due");
  const [date, setDate] = useState(todayISO());
  const [examId, setExamId] = useState("");
  const [noticeId, setNoticeId] = useState("");

  const { data: attendance = [] } = useAttendanceByDate(date);
  const { data: examResults = [] } = useExamResults(examId);

  const instName = localized(institution, "name") || t("app.name");

  const classById = useMemo(
    () => new Map(classes.map((c) => [c.id, localized(c, "name") || c.name])),
    [classes, localized],
  );
  const studentById = useMemo(
    () => new Map(students.map((s) => [s.id, s])),
    [students],
  );
  const templateByKey = useMemo(
    () => new Map(templates.map((tp) => [tp.key, tp])),
    [templates],
  );

  const sName = (s: StudentRow) =>
    lang === "bn" ? s.full_name_bn || s.full_name : s.full_name;
  const sPhone = (s: StudentRow) => s.guardian_phone || s.phone || "";
  const sClass = (s: StudentRow) =>
    (s.class_id ? classById.get(s.class_id) : "") || "";

  const templateBody = (key: TriggerKey): string => {
    const tp = templateByKey.get(key);
    if (!tp || !tp.enabled) return "";
    return (lang === "bn" ? tp.body_bn : tp.body_en) || "";
  };

  // Build recipients + rendered messages for the selected trigger.
  const recipients = useMemo<Recipient[]>(() => {
    const body = templateBody(trigger);
    const base = { institution: instName };

    if (trigger === "fee_due") {
      const dueByStudent = new Map<string, number>();
      for (const p of payments) {
        const due = Math.max(
          0,
          (Number(p.amount) || 0) - (Number(p.discount) || 0) - (Number(p.paid_amount) || 0),
        );
        if (due <= 0) continue;
        dueByStudent.set(p.student_id, (dueByStudent.get(p.student_id) || 0) + due);
      }
      return [...dueByStudent.entries()]
        .map(([sid, due]) => {
          const s = studentById.get(sid);
          if (!s) return null;
          return {
            id: sid,
            studentId: sid,
            name: sName(s),
            phone: sPhone(s),
            message: renderTemplate(body, {
              ...base,
              guardian: s.guardian_name || sName(s),
              name: sName(s),
              class: sClass(s),
              amount: formatMoney(due),
            }),
          } as Recipient;
        })
        .filter((r): r is Recipient => r !== null);
    }

    if (trigger === "fee_paid") {
      return payments.slice(0, 80).map((p) => {
        const s = studentById.get(p.student_id);
        const name = s ? sName(s) : p.title;
        return {
          id: p.id,
          studentId: p.student_id,
          name,
          phone: s ? sPhone(s) : "",
          message: renderTemplate(body, {
            ...base,
            guardian: s?.guardian_name || name,
            name,
            class: s ? sClass(s) : "",
            amount: formatMoney(p.paid_amount),
            receipt: p.receipt_no || "",
          }),
        } as Recipient;
      });
    }

    if (trigger === "absent") {
      return attendance
        .filter((a) => a.status === "absent")
        .map((a) => {
          const s = studentById.get(a.student_id);
          if (!s) return null;
          return {
            id: a.id,
            studentId: a.student_id,
            name: sName(s),
            phone: sPhone(s),
            message: renderTemplate(body, {
              ...base,
              guardian: s.guardian_name || sName(s),
              name: sName(s),
              class: sClass(s),
              date,
            }),
          } as Recipient;
        })
        .filter((r): r is Recipient => r !== null);
    }

    if (trigger === "result") {
      const exam = exams.find((e) => e.id === examId);
      const examName = exam ? localized(exam, "name") || exam.name : "";
      const byStudent = new Map<
        string,
        { obtained: number; full: number; failed: boolean }
      >();
      for (const r of examResults) {
        const agg = byStudent.get(r.student_id) ?? { obtained: 0, full: 0, failed: false };
        const subj = subjects.find((s) => s.id === r.subject_id);
        const pass = subj?.pass_marks ?? 33;
        agg.obtained += Number(r.marks_obtained) || 0;
        agg.full += Number(r.full_marks) || 0;
        if (r.is_absent || (Number(r.marks_obtained) || 0) < pass) agg.failed = true;
        byStudent.set(r.student_id, agg);
      }
      return [...byStudent.entries()]
        .map(([sid, agg]) => {
          const s = studentById.get(sid);
          if (!s) return null;
          const percent = agg.full > 0 ? (agg.obtained / agg.full) * 100 : 0;
          const band = agg.failed ? null : gradeFor(percent, gradeScale);
          return {
            id: sid,
            studentId: sid,
            name: sName(s),
            phone: sPhone(s),
            message: renderTemplate(body, {
              ...base,
              guardian: s.guardian_name || sName(s),
              name: sName(s),
              class: sClass(s),
              exam: examName,
              gpa: agg.failed ? "0.00" : Number(band?.grade_point ?? 0).toFixed(2),
              grade: agg.failed ? "F" : band?.letter ?? "—",
            }),
          } as Recipient;
        })
        .filter((r): r is Recipient => r !== null);
    }

    // notice
    const notice = notices.find((n) => n.id === noticeId);
    const title = notice ? localized(notice, "title") || notice.title : "";
    const content = notice ? localized(notice, "content") || notice.content || "" : "";
    if (!notice) return [];
    return students
      .filter((s) => s.status === "active")
      .map((s) => ({
        id: s.id,
        studentId: s.id,
        name: sName(s),
        phone: sPhone(s),
        message: renderTemplate(body, { ...base, title, body: content }),
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    trigger,
    date,
    examId,
    noticeId,
    payments,
    attendance,
    examResults,
    students,
    subjects,
    gradeScale,
    notices,
    classById,
    studentById,
    templateByKey,
    lang,
    instName,
  ]);

  // Preference-aware eligibility per channel.
  const smsAllowed = (r: Recipient) =>
    isChannelEnabled(prefIndex, r.studentId, trigger, "sms");
  const waAllowed = (r: Recipient) =>
    isChannelEnabled(prefIndex, r.studentId, trigger, "whatsapp");

  const withPhone = recipients.filter((r) => r.phone);
  const smsEligible = withPhone.filter(smsAllowed);

  // Selection: default to recipients with a phone number that allow SMS.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const selectionSig = `${trigger}|${date}|${examId}|${noticeId}|${recipients.length}|${preferences.length}`;
  useEffect(() => {
    setSelected(new Set(smsEligible.map((r) => r.id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectionSig]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });


  const [copiedId, setCopiedId] = useState<string | null>(null);
  const runSms = useServerFn(sendBulkSms);
  const [sending, setSending] = useState(false);

  async function logMessages(rows: Recipient[], channel: string, status: string) {
    if (rows.length === 0) return;
    await supabase.from("notification_logs").insert(
      rows.map((r) => ({
        template_key: trigger,
        channel,
        student_id: r.studentId,
        recipient_name: r.name,
        recipient_phone: r.phone,
        message: r.message,
        status,
      })),
    );
    void qc.invalidateQueries({ queryKey: notificationKeys.logs });
  }

  async function handleWhatsApp(r: Recipient) {
    window.open(whatsappLink(r.phone, r.message), "_blank", "noopener,noreferrer");
    await logMessages([r], "whatsapp", "sent");
  }

  async function handleCopy(r: Recipient) {
    try {
      await navigator.clipboard.writeText(r.message);
      setCopiedId(r.id);
      toast.success(t("nt.copied"));
      setTimeout(() => setCopiedId((c) => (c === r.id ? null : c)), 1500);
    } catch {
      /* ignore */
    }
  }

  async function handleSendAllSms() {
    const chosen = smsEligible.filter((r) => selected.has(r.id));
    if (chosen.length === 0) {
      toast.error(t("nt.selectRecipients"));
      return;
    }
    setSending(true);
    try {
      const sender =
        (institution?.name || "School").replace(/[^A-Za-z0-9]/g, "").slice(0, 11) || "School";
      const res = await runSms({
        data: {
          sender,
          messages: chosen.map((r) => ({ phone: r.phone, message: r.message })),
        },
      });
      if (!res.configured) {
        toast.error(t("nt.smsNotConfigured"));
        return;
      }
      if (res.sent > 0) toast.success(`${t("nt.smsSent")}: ${res.sent}`);
      if (res.failed > 0) toast.error(`${t("nt.smsFailed")}: ${res.failed}`);
      await logMessages(chosen, "sms", res.sent > 0 ? "sent" : "failed");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("nt.smsFailed"));
    } finally {
      setSending(false);
    }
  }

  const needsExam = trigger === "result";
  const needsNotice = trigger === "notice";
  const needsDate = trigger === "absent";

  return (
    <div>
      <PageHeader title={t("nt.title")} description={t("nt.desc")} />
      <Tabs defaultValue="send">
        <TabsList>
          <TabsTrigger value="send">{t("nt.tabSend")}</TabsTrigger>
          <TabsTrigger value="preferences">{t("nt.tabPrefs")}</TabsTrigger>
          <TabsTrigger value="templates">{t("nt.tabTemplates")}</TabsTrigger>
          <TabsTrigger value="log">{t("nt.tabLog")}</TabsTrigger>
        </TabsList>


        {/* SEND */}
        <TabsContent value="send" className="mt-4 space-y-4">
          <div className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <p className="font-medium">{t("nt.autoTitle")}</p>
              <p className="text-muted-foreground">{t("nt.autoDesc")}</p>
            </div>
          </div>

          <Card>
            <CardContent className="grid gap-4 pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground">
                  {t("nt.trigger")}
                </Label>
                <Select value={trigger} onValueChange={(v) => setTrigger(v as TriggerKey)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRIGGER_KEYS.map((k) => (
                      <SelectItem key={k} value={k}>
                        {t(`nt.${k}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {needsDate && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    {t("nt.date")}
                  </Label>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
              )}

              {needsExam && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    {t("nt.selectExam")}
                  </Label>
                  <Select value={examId} onValueChange={setExamId}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("nt.selectExam")} />
                    </SelectTrigger>
                    <SelectContent>
                      {exams.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {localized(e, "name") || e.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {needsNotice && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    {t("nt.selectNotice")}
                  </Label>
                  <Select value={noticeId} onValueChange={setNoticeId}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("nt.selectNotice")} />
                    </SelectTrigger>
                    <SelectContent>
                      {notices.map((n) => (
                        <SelectItem key={n.id} value={n.id}>
                          {localized(n, "title") || n.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {t("nt.recipients")}: {withPhone.length} / {recipients.length}
            </Badge>
            <Badge variant="outline">
              {t("nt.smsAllowed")}: {smsEligible.length}
            </Badge>
            <div className="flex-1" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelected(new Set(smsEligible.map((r) => r.id)))}
            >
              {t("nt.selectAll")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setSelected(new Set())}>
              {t("nt.clearAll")}
            </Button>
            <Button size="sm" onClick={handleSendAllSms} disabled={sending}>
              <Send className="h-4 w-4" /> {t("nt.sendAllSms")} ({selected.size})
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10" />
                    <TableHead>{t("nt.recipient")}</TableHead>
                    <TableHead>{t("nt.phone")}</TableHead>
                    <TableHead>{t("nt.message")}</TableHead>
                    <TableHead className="text-right">{t("nt.whatsapp")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recipients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                        {t("nt.noRecipients")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    recipients.map((r) => {
                      const smsOk = smsAllowed(r);
                      const waOk = waAllowed(r);
                      return (
                      <TableRow key={r.id} className={!smsOk && !waOk ? "opacity-60" : undefined}>
                        <TableCell>
                          <Checkbox
                            checked={selected.has(r.id)}
                            disabled={!r.phone || !smsOk}
                            onCheckedChange={() => toggle(r.id)}
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {r.name}
                          {!smsOk && (
                            <Badge variant="outline" className="ml-2 text-[10px]">
                              {t("nt.smsOptedOut")}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {r.phone || (
                            <span className="text-xs text-muted-foreground">{t("nt.noPhone")}</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-md text-xs text-muted-foreground">
                          {r.message}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleCopy(r)}
                              aria-label={t("nt.copy")}
                            >
                              {copiedId === r.id ? (
                                <Check className="h-4 w-4 text-success" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={!r.phone || !waOk}
                              title={!waOk ? t("nt.waOptedOut") : undefined}
                              onClick={() => handleWhatsApp(r)}
                            >
                              <MessageCircle className="h-4 w-4 text-success" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      );
                    })

                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PREFERENCES */}
        <TabsContent value="preferences" className="mt-4">
          <PreferencesTab />
        </TabsContent>



        {/* TEMPLATES */}
        <TabsContent value="templates" className="mt-4 space-y-4">
          <p className="text-sm text-muted-foreground">{t("nt.templatesDesc")}</p>
          {TRIGGER_KEYS.map((k) => {
            const tp = templateByKey.get(k);
            if (!tp) return null;
            return <TemplateCard key={k} triggerKey={k} template={tp} />;
          })}
        </TabsContent>

        {/* LOG */}
        <TabsContent value="log" className="mt-4">
          <LogTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TemplateCard({
  triggerKey,
  template,
}: {
  triggerKey: TriggerKey;
  template: NotificationTemplate;
}) {
  const { t } = useApp();
  const qc = useQueryClient();
  const [bn, setBn] = useState(template.body_bn);
  const [en, setEn] = useState(template.body_en);
  const [enabled, setEnabled] = useState(template.enabled);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const { error } = await supabase
      .from("notification_templates")
      .update({ body_bn: bn, body_en: en, enabled })
      .eq("id", template.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(t("nt.saved"));
    void qc.invalidateQueries({ queryKey: notificationKeys.templates });
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="text-base">{t(`nt.${triggerKey}`)}</CardTitle>
        <div className="flex items-center gap-2">
          <Label className="text-xs text-muted-foreground">{t("nt.enabled")}</Label>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-muted-foreground">{t("nt.bodyBn")}</Label>
          <Textarea value={bn} rows={2} onChange={(e) => setBn(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-muted-foreground">{t("nt.bodyEn")}</Label>
          <Textarea value={en} rows={2} onChange={(e) => setEn(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">{t("nt.placeholders")}:</span>
          {TEMPLATE_PLACEHOLDERS[triggerKey].map((p) => (
            <code key={p} className="rounded bg-muted px-1.5 py-0.5 text-xs">
              {p}
            </code>
          ))}
        </div>
        <Button size="sm" onClick={save} disabled={saving}>
          {t("nt.save")}
        </Button>
      </CardContent>
    </Card>
  );
}

function LogTab() {
  const { t } = useApp();
  const { data: logs = [] } = useNotificationLogs();

  const statusLabel = (s: string) =>
    t(`nt.status_${s}`) !== `nt.status_${s}` ? t(`nt.status_${s}`) : s;

  function exportCsv() {
    downloadCsv("notification-log", logs, [
      { header: "Time", pick: (r) => new Date(r.created_at).toLocaleString() },
      { header: "Type", pick: (r) => (r.template_key ? t(`nt.${r.template_key}`) : "") },
      { header: "Channel", pick: (r) => r.channel },
      { header: "Recipient", pick: (r) => r.recipient_name },
      { header: "Phone", pick: (r) => r.recipient_phone },
      { header: "Status", pick: (r) => r.status },
      { header: "Message", pick: (r) => r.message },
    ]);
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={logs.length === 0}>
          <Download className="h-4 w-4" /> {t("nt.exportCsv")}
        </Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("nt.sentAt")}</TableHead>
                <TableHead>{t("nt.trigger")}</TableHead>
                <TableHead>{t("nt.channel")}</TableHead>
                <TableHead>{t("nt.recipient")}</TableHead>
                <TableHead>{t("nt.phone")}</TableHead>
                <TableHead>{t("nt.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    {t("nt.logEmpty")}
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="whitespace-nowrap text-xs">
                      {new Date(l.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell>{l.template_key ? t(`nt.${l.template_key}`) : "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{l.channel}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">{l.recipient_name}</TableCell>
                    <TableCell>{l.recipient_phone}</TableCell>
                    <TableCell>
                      <Badge variant={l.status === "sent" ? "default" : "destructive"}>
                        {statusLabel(l.status)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function PreferencesTab() {
  const { t, lang } = useApp();
  const localized = useLocalized();
  const qc = useQueryClient();
  const { data: students = [] } = useStudents();
  const { data: classes = [] } = useClasses();
  const { data: preferences = [] } = useNotificationPreferences();

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const classById = useMemo(
    () => new Map(classes.map((c) => [c.id, localized(c, "name") || c.name])),
    [classes, localized],
  );
  const prefIndex = useMemo(() => indexPreferences(preferences), [preferences]);

  const sName = (s: StudentRow) =>
    lang === "bn" ? s.full_name_bn || s.full_name : s.full_name;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = students.filter((s) => s.status === "active");
    if (!q) return list.slice(0, 100);
    return list
      .filter(
        (s) =>
          s.full_name.toLowerCase().includes(q) ||
          (s.full_name_bn || "").toLowerCase().includes(q) ||
          (s.student_code || "").toLowerCase().includes(q) ||
          (s.roll || "").toLowerCase().includes(q),
      )
      .slice(0, 100);
  }, [students, search]);

  const selected = selectedId ? students.find((s) => s.id === selectedId) : null;

  async function setPref(trigger: TriggerKey, channel: Channel, value: boolean) {
    if (!selected) return;
    const key = `${trigger}|${channel}`;
    setSavingKey(key);
    const existing = prefIndex.get(`${selected.id}|${trigger}`);
    const row = {
      student_id: selected.id,
      trigger_key: trigger,
      sms_enabled:
        channel === "sms" ? value : existing?.sms_enabled ?? true,
      whatsapp_enabled:
        channel === "whatsapp" ? value : existing?.whatsapp_enabled ?? true,
    };
    const { error } = await supabase
      .from("notification_preferences")
      .upsert(row, { onConflict: "student_id,trigger_key" });
    setSavingKey(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    void qc.invalidateQueries({ queryKey: notificationKeys.preferences });
  }

  return (
    <div className="grid gap-4 md:grid-cols-[280px_1fr]">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("nt.selectStudent")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Input
            placeholder={t("nt.searchStudent")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="max-h-[420px] space-y-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t("nt.noStudents")}
              </p>
            ) : (
              filtered.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                    selectedId === s.id
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  <span className="font-medium">{sName(s)}</span>
                  <span
                    className={`ml-2 text-xs ${
                      selectedId === s.id
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    }`}
                  >
                    {s.class_id ? classById.get(s.class_id) : ""}
                    {s.roll ? ` · ${s.roll}` : ""}
                  </span>
                </button>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {selected ? sName(selected) : t("nt.prefsTitle")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!selected ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {t("nt.prefsHint")}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("nt.trigger")}</TableHead>
                  <TableHead className="text-center">{t("nt.sms")}</TableHead>
                  <TableHead className="text-center">{t("nt.whatsapp")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {TRIGGER_KEYS.map((k) => {
                  const p = prefIndex.get(`${selected.id}|${k}`);
                  const smsOn = p ? p.sms_enabled : true;
                  const waOn = p ? p.whatsapp_enabled : true;
                  return (
                    <TableRow key={k}>
                      <TableCell className="font-medium">{t(`nt.${k}`)}</TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={smsOn}
                          disabled={savingKey === `${k}|sms`}
                          onCheckedChange={(v) => setPref(k, "sms", v)}
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={waOn}
                          disabled={savingKey === `${k}|whatsapp`}
                          onCheckedChange={(v) => setPref(k, "whatsapp", v)}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

