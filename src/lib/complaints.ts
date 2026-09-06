import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type ComplaintRow = Tables<"complaints">;

export const complaintKeys = {
  all: ["complaints"] as const,
  mine: ["complaints", "mine"] as const,
};

export const COMPLAINT_STATUSES = ["open", "in_progress", "resolved", "closed"] as const;
export const COMPLAINT_CATEGORIES = ["general", "academic", "fees", "attendance", "behaviour", "other"] as const;

/** All complaints (admin view — RLS limits others to their own rows). */
export function useComplaints() {
  return useQuery({
    queryKey: complaintKeys.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("complaints")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ComplaintRow[];
    },
  });
}

/** Complaints created by the signed-in user (student / guardian portal). */
export function useMyComplaints(userId?: string) {
  return useQuery({
    queryKey: [...complaintKeys.mine, userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("complaints")
        .select("*")
        .eq("created_by", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ComplaintRow[];
    },
    enabled: !!userId,
  });
}
