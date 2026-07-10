import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const inputSchema = z.object({
  sender: z.string().trim().max(11).default("School"),
  messages: z
    .array(
      z.object({
        phone: z.string().trim().min(6).max(20),
        message: z.string().trim().min(1).max(1000),
      }),
    )
    .min(1)
    .max(200),
});

/** Convert a phone to a GatewayAPI MSISDN integer (country code + number, no +). */
function toMsisdn(raw: string): number | null {
  let digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) digits = "880" + digits.slice(1);
  else if (digits.length === 10) digits = "880" + digits;
  const n = Number(digits);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export type SmsResult = {
  sent: number;
  failed: number;
  configured: boolean;
  error?: string;
};

/**
 * Send SMS messages to guardians via the GatewayAPI connector.
 * Requires the GatewayAPI connector to be linked (GATEWAYAPI_API_KEY).
 * Any signed-in staff member with a management role can send.
 */
export const sendBulkSms = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data, context }): Promise<SmsResult> => {
    // Authorize: must have a staff/management role
    const { data: canPeople } = await context.supabase.rpc("can_manage_people", {
      _user_id: context.userId,
    });
    const { data: canFinance } = await context.supabase.rpc("can_manage_finance", {
      _user_id: context.userId,
    });
    const { data: canAttend } = await context.supabase.rpc("can_record_attendance", {
      _user_id: context.userId,
    });
    if (!canPeople && !canFinance && !canAttend) {
      throw new Error("Forbidden");
    }

    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    const GATEWAYAPI_API_KEY = process.env.GATEWAYAPI_API_KEY;
    if (!LOVABLE_API_KEY || !GATEWAYAPI_API_KEY) {
      return { sent: 0, failed: data.messages.length, configured: false };
    }

    const GATEWAY_URL = "https://connector-gateway.lovable.dev/gatewayapi";
    let sent = 0;
    let failed = 0;
    let lastError: string | undefined;

    for (const m of data.messages) {
      const recipient = toMsisdn(m.phone);
      if (!recipient) {
        failed += 1;
        continue;
      }
      try {
        const res = await fetch(`${GATEWAY_URL}/mobile/single`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "X-Connection-Api-Key": GATEWAYAPI_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sender: data.sender || "School",
            recipient,
            message: m.message,
          }),
        });
        if (res.ok) {
          sent += 1;
        } else {
          failed += 1;
          lastError = `[${res.status}] ${await res.text()}`;
        }
      } catch (err) {
        failed += 1;
        lastError = err instanceof Error ? err.message : String(err);
      }
    }

    return { sent, failed, configured: true, error: lastError };
  });
