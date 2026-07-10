import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type SchedulerJob = "fee_due" | "absent";

type RunResult = {
  job: SchedulerJob;
  candidates: number;
  optedOut: number;
  noPhone: number;
  sent: number;
  failed: number;
  configured: boolean;
  error?: string;
};

/** Fill {placeholders} in a template body with real values (missing -> ""). */
function render(
  body: string,
  values: Record<string, string | number | null | undefined>,
): string {
  return body.replace(/\{(\w+)\}/g, (_m, key: string) => {
    const v = values[key];
    return v === null || v === undefined ? "" : String(v);
  });
}

/** Convert a phone to a GatewayAPI MSISDN integer (Bangladesh, country code, no +). */
function toMsisdn(raw: string | null | undefined): number | null {
  if (!raw) return null;
  let digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.startsWith("880")) {
    // already has country code
  } else if (digits.startsWith("0")) digits = "880" + digits.slice(1);
  else if (digits.length === 10) digits = "880" + digits;
  const n = Number(digits);
  return Number.isFinite(n) && n > 0 ? n : null;
}

const GATEWAY_URL = "https://connector-gateway.lovable.dev/gatewayapi";

async function sendSms(
  sender: string,
  recipient: number,
  message: string,
): Promise<{ ok: boolean; error?: string }> {
  const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
  const GATEWAYAPI_API_KEY = process.env.GATEWAYAPI_API_KEY;
  if (!LOVABLE_API_KEY || !GATEWAYAPI_API_KEY) {
    return { ok: false, error: "not_configured" };
  }
  try {
    const res = await fetch(`${GATEWAY_URL}/mobile/single`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": GATEWAYAPI_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sender, recipient, message }),
    });
    if (res.ok) return { ok: true };
    return { ok: false, error: `[${res.status}] ${await res.text()}` };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

type StudentLite = {
  id: string;
  full_name: string;
  full_name_bn: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  phone: string | null;
  class_id: string | null;
  status: string;
};

/**
 * Run a scheduled notification job (fee reminders or absence alerts).
 * Uses the service-role client, respects per-student SMS preferences,
 * sends via GatewayAPI, and records each message in notification_logs.
 */
export async function runScheduledNotifications(
  job: SchedulerJob,
): Promise<RunResult> {
  const result: RunResult = {
    job,
    candidates: 0,
    optedOut: 0,
    noPhone: 0,
    sent: 0,
    failed: 0,
    configured: Boolean(process.env.LOVABLE_API_KEY && process.env.GATEWAYAPI_API_KEY),
  };

  // Institution + template + classes + preferences (shared)
  const [{ data: settings }, { data: template }, { data: classes }] = await Promise.all([
    supabaseAdmin.from("institution_settings").select("name, name_bn, default_language").maybeSingle(),
    supabaseAdmin
      .from("notification_templates")
      .select("key, body_bn, body_en, enabled")
      .eq("key", job)
      .maybeSingle(),
    supabaseAdmin.from("classes").select("id, name, name_bn"),
  ]);

  if (!template || !template.enabled) {
    result.error = "template_disabled";
    return result;
  }

  const lang = settings?.default_language === "bn" ? "bn" : "en";
  const instName =
    (lang === "bn" ? settings?.name_bn || settings?.name : settings?.name) || "";
  const body = lang === "bn" ? template.body_bn : template.body_en;
  const className = new Map(
    (classes ?? []).map((c) => [c.id, (lang === "bn" ? c.name_bn || c.name : c.name) || ""]),
  );

  // Preferences for this trigger (opt-outs)
  const { data: prefs } = await supabaseAdmin
    .from("notification_preferences")
    .select("student_id, sms_enabled")
    .eq("trigger_key", job);
  const smsOff = new Set(
    (prefs ?? []).filter((p) => p.sms_enabled === false).map((p) => p.student_id),
  );

  // Build recipient list depending on the job
  type Target = { student: StudentLite; amount?: number };
  const targets: Target[] = [];
  const today = new Date().toISOString().slice(0, 10);

  if (job === "fee_due") {
    const [{ data: students }, { data: payments }] = await Promise.all([
      supabaseAdmin
        .from("students")
        .select(
          "id, full_name, full_name_bn, guardian_name, guardian_phone, phone, class_id, status",
        )
        .eq("status", "active"),
      supabaseAdmin.from("fee_payments").select("student_id, amount, discount, paid_amount"),
    ]);
    const studentById = new Map((students ?? []).map((s) => [s.id, s as StudentLite]));
    const dueBy = new Map<string, number>();
    for (const p of payments ?? []) {
      const due =
        (Number(p.amount) || 0) - (Number(p.discount) || 0) - (Number(p.paid_amount) || 0);
      dueBy.set(p.student_id, (dueBy.get(p.student_id) ?? 0) + Math.max(0, due));
    }
    for (const [sid, amount] of dueBy) {
      if (amount <= 0) continue;
      const student = studentById.get(sid);
      if (student) targets.push({ student, amount });
    }
  } else {
    // absent: students marked absent today
    const { data: rows } = await supabaseAdmin
      .from("attendance")
      .select("student_id, status, date")
      .eq("date", today)
      .eq("status", "absent");
    const ids = [...new Set((rows ?? []).map((r) => r.student_id))];
    if (ids.length > 0) {
      const { data: students } = await supabaseAdmin
        .from("students")
        .select(
          "id, full_name, full_name_bn, guardian_name, guardian_phone, phone, class_id, status",
        )
        .in("id", ids)
        .eq("status", "active");
      for (const s of students ?? []) targets.push({ student: s as StudentLite });
    }
  }

  result.candidates = targets.length;
  if (targets.length === 0) return result;
  if (!result.configured) {
    result.failed = targets.length;
    result.error = "not_configured";
    return result;
  }

  const sender = "School";
  const logs: {
    channel: string;
    template_key: string;
    student_id: string;
    recipient_name: string | null;
    recipient_phone: string | null;
    message: string;
    status: string;
  }[] = [];

  for (const { student, amount } of targets) {
    if (smsOff.has(student.id)) {
      result.optedOut += 1;
      continue;
    }
    const phone = student.guardian_phone || student.phone;
    const recipient = toMsisdn(phone);
    if (!recipient) {
      result.noPhone += 1;
      continue;
    }
    const name = lang === "bn" ? student.full_name_bn || student.full_name : student.full_name;
    const message = render(body, {
      guardian: student.guardian_name || name,
      name,
      class: student.class_id ? className.get(student.class_id) : "",
      amount: amount != null ? Math.round(amount) : "",
      date: today,
      institution: instName,
    });
    const { ok, error } = await sendSms(sender, recipient, message);
    if (ok) result.sent += 1;
    else {
      result.failed += 1;
      result.error = error;
    }
    logs.push({
      channel: "sms",
      template_key: job,
      student_id: student.id,
      recipient_name: name,
      recipient_phone: phone,
      message,
      status: ok ? "sent" : "failed",
    });
  }

  if (logs.length > 0) {
    await supabaseAdmin.from("notification_logs").insert(logs);
  }

  return result;
}
