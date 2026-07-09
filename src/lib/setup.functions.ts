import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const setupSchema = z.object({
  institution_type: z.string().min(1),
  name: z.string().min(1),
  name_bn: z.string().optional().nullable(),
  slogan: z.string().optional().nullable(),
  slogan_bn: z.string().optional().nullable(),
  eiin: z.string().optional().nullable(),
  academic_year: z.string().optional().nullable(),
  hotline: z.string().optional().nullable(),
  whatsapp: z.string().optional().nullable(),
  default_language: z.enum(["bn", "en"]).default("bn"),
});

/**
 * Bootstrap the very first Super Admin + institution config.
 * Only works while NO super_admin exists yet (first-run). Refuses afterwards,
 * so it cannot be used for privilege escalation once setup is done.
 */
export const completeSetup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => setupSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Refuse if setup already completed
    const { data: existing, error: exErr } = await supabaseAdmin
      .from("user_roles")
      .select("id")
      .eq("role", "super_admin")
      .limit(1);
    if (exErr) throw new Error(exErr.message);
    if (existing && existing.length > 0) {
      throw new Error("Setup has already been completed.");
    }

    // Assign super_admin to the current user
    const { error: roleErr } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: context.userId, role: "super_admin" });
    if (roleErr) throw new Error(roleErr.message);

    // Save institution settings into the singleton row
    const { data: row } = await supabaseAdmin
      .from("institution_settings")
      .select("id")
      .limit(1)
      .maybeSingle();

    const payload = {
      institution_type: data.institution_type,
      name: data.name,
      name_bn: data.name_bn ?? null,
      slogan: data.slogan ?? null,
      slogan_bn: data.slogan_bn ?? null,
      eiin: data.eiin ?? null,
      academic_year: data.academic_year ?? null,
      hotline: data.hotline ?? null,
      whatsapp: data.whatsapp ?? null,
      default_language: data.default_language,
    };

    if (row?.id) {
      const { error } = await supabaseAdmin
        .from("institution_settings")
        .update(payload)
        .eq("id", row.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabaseAdmin.from("institution_settings").insert(payload);
      if (error) throw new Error(error.message);
    }

    return { ok: true };
  });
