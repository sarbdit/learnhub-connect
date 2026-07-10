import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type NotificationTemplate = Tables<"notification_templates">;
export type NotificationLog = Tables<"notification_logs">;
export type NotificationPreference = Tables<"notification_preferences">;

export type TriggerKey = "fee_due" | "fee_paid" | "absent" | "result" | "notice";

export type Channel = "sms" | "whatsapp";

export const TRIGGER_KEYS: TriggerKey[] = [
  "fee_due",
  "fee_paid",
  "absent",
  "result",
  "notice",
];

/** Placeholder tokens available per trigger (for the templates help text). */
export const TEMPLATE_PLACEHOLDERS: Record<TriggerKey, string[]> = {
  fee_due: ["{guardian}", "{name}", "{class}", "{amount}", "{institution}"],
  fee_paid: ["{guardian}", "{name}", "{class}", "{amount}", "{receipt}", "{institution}"],
  absent: ["{guardian}", "{name}", "{class}", "{date}", "{institution}"],
  result: ["{guardian}", "{name}", "{class}", "{exam}", "{gpa}", "{grade}", "{institution}"],
  notice: ["{title}", "{body}", "{institution}"],
};

export const notificationKeys = {
  templates: ["admin", "notification_templates"] as const,
  logs: ["admin", "notification_logs"] as const,
  preferences: ["admin", "notification_preferences"] as const,
};

export function useNotificationTemplates() {
  return useQuery({
    queryKey: notificationKeys.templates,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notification_templates")
        .select("*")
        .order("key", { ascending: true });
      if (error) throw error;
      return data as NotificationTemplate[];
    },
  });
}

export function useNotificationLogs() {
  return useQuery({
    queryKey: notificationKeys.logs,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notification_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data as NotificationLog[];
    },
  });
}

export function useNotificationPreferences() {
  return useQuery({
    queryKey: notificationKeys.preferences,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notification_preferences")
        .select("*");
      if (error) throw error;
      return data as NotificationPreference[];
    },
  });
}

/** Index preferences by `${studentId}|${triggerKey}` for fast lookups. */
export function indexPreferences(
  prefs: NotificationPreference[],
): Map<string, NotificationPreference> {
  return new Map(prefs.map((p) => [`${p.student_id}|${p.trigger_key}`, p]));
}

/**
 * Whether a channel is enabled for a student + trigger.
 * Missing rows mean opted-in (default true).
 */
export function isChannelEnabled(
  index: Map<string, NotificationPreference>,
  studentId: string | null,
  trigger: TriggerKey,
  channel: Channel,
): boolean {
  if (!studentId) return true;
  const p = index.get(`${studentId}|${trigger}`);
  if (!p) return true;
  return channel === "sms" ? p.sms_enabled : p.whatsapp_enabled;
}



/** Fill {placeholders} in a template body with real values (missing -> ""). */
export function renderTemplate(
  body: string,
  values: Record<string, string | number | null | undefined>,
): string {
  return body.replace(/\{(\w+)\}/g, (_m, key: string) => {
    const v = values[key];
    return v === null || v === undefined ? "" : String(v);
  });
}

/** Normalize a Bangladeshi phone number to E.164 digits (880...) for wa.me. */
export function normalizePhone(raw: string | null | undefined): string {
  if (!raw) return "";
  let digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return "880" + digits.slice(1);
  if (digits.length === 10) return "880" + digits; // 1XXXXXXXXX
  return digits;
}

/** Build a WhatsApp click-to-chat deep link. */
export function whatsappLink(phone: string | null | undefined, message: string): string {
  const intl = normalizePhone(phone);
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}
