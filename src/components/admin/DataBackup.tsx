import { useRef, useState } from "react";
import { toast } from "sonner";
import { Download, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { logActivity } from "@/lib/activity";
import { Button } from "@/components/ui/button";

/** Tables included in a backup, in dependency order (parents first). */
const TABLES = [
  "classes", "sections", "groups", "shifts", "academic_years", "departments", "subjects",
  "teachers", "staff", "students", "fee_types", "fee_payments", "salary_payments", "transactions",
  "attendance", "employee_attendance", "exams", "exam_results", "grade_scale", "notices",
  "routine_slots", "teacher_assignments", "syllabus", "admission_applications",
] as const;
type TableName = (typeof TABLES)[number];

export function DataBackup() {
  const { t } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const exportAll = async () => {
    setBusy(true);
    const out: Record<string, unknown[]> = {};
    for (const tbl of TABLES) {
      const { data, error } = await supabase.from(tbl).select("*");
      if (error) {
        setBusy(false);
        return toast.error(t("am.error"), { description: `${tbl}: ${error.message}` });
      }
      out[tbl] = data ?? [];
    }
    const blob = new Blob([JSON.stringify({ version: 1, exported_at: new Date().toISOString(), tables: out }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `smart-edu-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setBusy(false);
    toast.success(t("bk.exported"));
    void logActivity("data.export", { description: "Full backup downloaded" });
  };

  const importFile = async (file: File) => {
    setBusy(true);
    try {
      const json = JSON.parse(await file.text()) as { tables?: Record<string, unknown[]> };
      if (!json.tables) throw new Error("Invalid backup file");
      let total = 0;
      for (const tbl of TABLES) {
        const rows = json.tables[tbl];
        if (!Array.isArray(rows) || rows.length === 0) continue;
        const { error } = await supabase.from(tbl as TableName).upsert(rows as never, { onConflict: "id" });
        if (error) throw new Error(`${tbl}: ${error.message}`);
        total += rows.length;
      }
      toast.success(t("bk.imported"), { description: `${total}` });
      void logActivity("data.import", { description: `${total} rows restored` });
    } catch (e) {
      toast.error(t("am.error"), { description: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
      <h2 className="text-lg font-bold text-foreground">{t("bk.title")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("bk.desc")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => void exportAll()} disabled={busy}><Download className="h-4 w-4" /> {t("bk.export")}</Button>
        <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={busy}><Upload className="h-4 w-4" /> {t("bk.import")}</Button>
        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && void importFile(e.target.files[0])} />
      </div>
    </section>
  );
}
