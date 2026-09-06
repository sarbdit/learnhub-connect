import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type ActivityLogRow = Tables<"activity_logs">;

/**
 * Record an activity / login entry. Fire-and-forget: never throws, so a
 * logging failure can't break the surrounding user action.
 */
export async function logActivity(
  action: string,
  opts?: { entity?: string; entityId?: string; description?: string; userId?: string },
) {
  try {
    let uid = opts?.userId;
    if (!uid) {
      const { data } = await supabase.auth.getUser();
      uid = data.user?.id;
    }
    if (!uid) return;
    await supabase.from("activity_logs").insert({
      user_id: uid,
      action,
      entity: opts?.entity ?? null,
      entity_id: opts?.entityId ?? null,
      description: opts?.description ?? null,
      user_agent:
        typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 240) : null,
    });
  } catch {
    /* ignore */
  }
}

export const activityKeys = {
  logs: ["admin", "activity_logs"] as const,
};

export function useActivityLogs(limit = 300) {
  return useQuery({
    queryKey: [...activityKeys.logs, limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as ActivityLogRow[];
    },
  });
}

/** Resolve user ids to display names via profiles. */
export function useProfileNames() {
  return useQuery({
    queryKey: ["admin", "profile_names"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, full_name");
      if (error) throw error;
      const map: Record<string, string> = {};
      for (const p of data ?? []) map[p.id] = p.full_name ?? "";
      return map;
    },
    staleTime: 60_000,
  });
}
