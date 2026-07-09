import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, Pin } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { NoticeDialog } from "@/components/admin/NoticeDialog";
import {
  useNotices,
  useInvalidateAdmin,
  adminKeys,
  type NoticeRow,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin/notices")({
  component: NoticesPage,
});

function NoticesPage() {
  const { t } = useApp();
  const localized = useLocalized();
  const invalidate = useInvalidateAdmin();
  const { data: notices = [], isLoading } = useNotices();

  const [dialog, setDialog] = useState(false);
  const [edit, setEdit] = useState<NoticeRow | null>(null);

  const refresh = () => invalidate(adminKeys.notices);

  return (
    <div>
      <PageHeader
        title={t("nm.title")}
        description={t("nm.desc")}
        action={
          <Button onClick={() => { setEdit(null); setDialog(true); }}>
            <Plus className="h-4 w-4" /> {t("nm.addNotice")}
          </Button>
        }
      />

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("nm.noticeTitle")}</TableHead>
              <TableHead>{t("nm.category")}</TableHead>
              <TableHead>{t("nm.publishDate")}</TableHead>
              <TableHead>{t("am.status")}</TableHead>
              <TableHead className="text-right">{t("am.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">{t("common.loading")}</TableCell></TableRow>
            ) : notices.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">{t("am.noData")}</TableCell></TableRow>
            ) : (
              notices.map((n) => (
                <TableRow key={n.id}>
                  <TableCell className="font-semibold text-foreground">
                    <span className="inline-flex items-center gap-2">
                      {n.is_pinned && <Pin className="h-3.5 w-3.5 text-primary" />}
                      {localized(n, "title") || n.title}
                    </span>
                  </TableCell>
                  <TableCell className="capitalize">{n.category || "—"}</TableCell>
                  <TableCell>{n.publish_date}</TableCell>
                  <TableCell>
                    <Badge variant={n.is_published ? "default" : "secondary"}>
                      {n.is_published ? t("nm.published") : t("ex.draft")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => { setEdit(n); setDialog(true); }}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <DeleteButton table="notices" id={n.id} onDeleted={refresh} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <NoticeDialog open={dialog} onOpenChange={setDialog} notice={edit} onSaved={refresh} />
    </div>
  );
}
