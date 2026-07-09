import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Pencil, Send, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ExamDialog } from "@/components/admin/ExamDialog";
import {
  useExams,
  useClasses,
  useInvalidateAdmin,
  adminKeys,
  type ExamRow,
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

export const Route = createFileRoute("/_authenticated/admin/exams")({
  component: ExamsPage,
});

function ExamsPage() {
  const { t, lang } = useApp();
  const localized = useLocalized();
  const invalidate = useInvalidateAdmin();
  const { data: exams = [], isLoading } = useExams();
  const { data: classes = [] } = useClasses();

  const [dialog, setDialog] = useState(false);
  const [edit, setEdit] = useState<ExamRow | null>(null);

  const classMap = useMemo(
    () => Object.fromEntries(classes.map((c) => [c.id, (lang === "bn" ? c.name_bn : c.name) || c.name])),
    [classes, lang],
  );

  const refresh = () => invalidate(adminKeys.exams);
  const typeLabel = (v: string) =>
    t(v === "midterm" ? "ex.midterm" : v === "final" ? "ex.final" : v === "test" ? "ex.test" : v === "model" ? "ex.model" : "ex.term");

  const togglePublish = async (exam: ExamRow) => {
    const { error } = await supabase
      .from("exams")
      .update({ is_published: !exam.is_published })
      .eq("id", exam.id);
    if (error) {
      toast.error(t("am.error"), { description: error.message });
      return;
    }
    toast.success(exam.is_published ? t("am.saved") : t("ex.publishedToast"));
    refresh();
  };

  return (
    <div>
      <PageHeader
        title={t("ex.title")}
        description={t("ex.desc")}
        action={
          <Button onClick={() => { setEdit(null); setDialog(true); }}>
            <Plus className="h-4 w-4" /> {t("ex.addExam")}
          </Button>
        }
      />

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("ex.name")}</TableHead>
              <TableHead>{t("ex.examType")}</TableHead>
              <TableHead>{t("am.class")}</TableHead>
              <TableHead>{t("ex.year")}</TableHead>
              <TableHead>{t("ex.startDate")}</TableHead>
              <TableHead>{t("am.status")}</TableHead>
              <TableHead className="text-right">{t("am.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">{t("common.loading")}</TableCell></TableRow>
            ) : exams.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">{t("ex.noExams")}</TableCell></TableRow>
            ) : (
              exams.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-semibold text-foreground">{localized(e, "name") || e.name}</TableCell>
                  <TableCell>{typeLabel(e.exam_type)}</TableCell>
                  <TableCell>{e.class_id ? classMap[e.class_id] : t("ex.allClasses")}</TableCell>
                  <TableCell>{e.academic_year || "—"}</TableCell>
                  <TableCell>{e.start_date || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={e.is_published ? "default" : "secondary"}>
                      {e.is_published ? t("ex.published") : t("ex.draft")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" title={e.is_published ? t("ex.unpublish") : t("ex.publish")} onClick={() => void togglePublish(e)}>
                      {e.is_published ? <EyeOff className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => { setEdit(e); setDialog(true); }}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <DeleteButton table="exams" id={e.id} onDeleted={refresh} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ExamDialog open={dialog} onOpenChange={setDialog} exam={edit} classes={classes} onSaved={refresh} />
    </div>
  );
}
