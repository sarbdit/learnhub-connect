import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { useApp } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { useActivityLogs, useProfileNames } from "@/lib/activity";
import { downloadCsv } from "@/lib/csv";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin/activity")({
  head: () => ({ meta: [{ title: "কার্যক্রম ও লগইন ইতিহাস — Smart Edu Manager" }] }),
  component: ActivityPage,
});

function ActivityPage() {
  const { t } = useApp();
  const { data: logs = [], isLoading } = useActivityLogs(500);
  const { data: names = {} } = useProfileNames();
  const [onlyLogin, setOnlyLogin] = useState(false);
  const [q, setQ] = useState("");
  const list = logs.filter(
    (l) =>
      (!onlyLogin || l.action === "auth.login") &&
      (!q || `${l.action} ${l.description ?? ""} ${names[l.user_id ?? ""] ?? ""}`.toLowerCase().includes(q.toLowerCase())),
  );
  const who = (id: string | null) => (id ? names[id] || id.slice(0, 8) : "—");
  return (
    <div>
      <PageHeader
        title={t("al.title")}
        description={t("al.desc")}
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCsv("activity-log", list, [
                { header: "Time", pick: (r) => r.created_at },
                { header: "User", pick: (r) => who(r.user_id) },
                { header: "Action", pick: (r) => r.action },
                { header: "Details", pick: (r) => r.description },
                { header: "Device", pick: (r) => r.user_agent },
              ])
            }
          >
            <Download className="h-4 w-4" /> CSV
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input className="max-w-xs" placeholder={t("al.search")} value={q} onChange={(e) => setQ(e.target.value)} />
        <Button variant={onlyLogin ? "default" : "outline"} size="sm" onClick={() => setOnlyLogin((v) => !v)}>
          {t("al.loginOnly")}
        </Button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("al.time")}</TableHead>
              <TableHead>{t("al.user")}</TableHead>
              <TableHead>{t("al.action")}</TableHead>
              <TableHead>{t("al.details")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  {isLoading ? t("common.loading") : t("am.noData")}
                </TableCell>
              </TableRow>
            ) : (
              list.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="whitespace-nowrap text-xs">{new Date(l.created_at).toLocaleString()}</TableCell>
                  <TableCell className="font-semibold">{who(l.user_id)}</TableCell>
                  <TableCell>
                    <Badge variant={l.action === "auth.login" ? "default" : "secondary"}>
                      {l.action === "auth.login" ? t("al.login") : l.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-md truncate text-xs text-muted-foreground" title={l.user_agent ?? ""}>
                    {l.description || l.user_agent || "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
