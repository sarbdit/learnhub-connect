import { useQuery } from "@tanstack/react-query";
import { Pin, Bell, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp, useLocalized } from "@/lib/app-settings";
import { Section, SectionHeading } from "@/components/landing/Section";

interface Notice {
  id: string;
  title: string;
  title_bn: string | null;
  category: string | null;
  is_pinned: boolean;
  publish_date: string;
}

export function NoticesSection() {
  const { t, lang } = useApp();
  const localized = useLocalized();

  const { data: notices = [], isLoading } = useQuery({
    queryKey: ["notices", "public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notices")
        .select("id, title, title_bn, category, is_pinned, publish_date")
        .eq("is_published", true)
        .order("is_pinned", { ascending: false })
        .order("publish_date", { ascending: false })
        .limit(6);
      if (error) throw error;
      return data as Notice[];
    },
    staleTime: 60_000,
  });

  return (
    <Section id="notices" className="bg-muted/40">
      <SectionHeading tag={t("notices.tag")} title={t("notices.title")} />
      <div className="mx-auto max-w-3xl">
        {isLoading ? (
          <p className="text-center text-muted-foreground">{t("common.loading")}</p>
        ) : notices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
            <Bell className="mx-auto mb-3 h-8 w-8 opacity-50" />
            {t("notices.empty")}
          </div>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            {notices.map((n) => (
              <li
                key={n.id}
                className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50 sm:p-5"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  {n.is_pinned ? <Pin className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">
                    {localized(n, "title")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(n.publish_date).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                    {n.category ? ` · ${n.category}` : ""}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
