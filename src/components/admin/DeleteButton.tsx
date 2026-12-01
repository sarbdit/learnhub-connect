import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type TableName =
  | "departments"
  | "students"
  | "teachers"
  | "staff"
  | "classes"
  | "sections"
  | "subjects"
  | "fee_types"
  | "fee_payments"
  | "salary_payments"
  | "transactions"
  | "exams"
  | "exam_results"
  | "grade_scale"
  | "notices"
  | "admission_applications"
  | "groups"
  | "academic_years"
  | "shifts"
  | "routine_slots"
  | "teacher_assignments"
  | "syllabus";

export function DeleteButton({
  table,
  id,
  onDeleted,
}: {
  table: TableName;
  id: string;
  onDeleted: () => void;
}) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    const { error } = await supabase.from(table).delete().eq("id", id);
    setBusy(false);
    if (error) {
      toast.error(t("am.error"), { description: error.message });
      return;
    }
    toast.success(t("am.deleted"));
    onDeleted();
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
          <Trash2 className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("am.confirmDelete")}</AlertDialogTitle>
          <AlertDialogDescription>{t("am.confirmDeleteBody")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("am.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            onClick={(e) => {
              e.preventDefault();
              void handleDelete();
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {t("am.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
