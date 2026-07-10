import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FileText, Upload, Trash2, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SelectField } from "@/components/admin/fields";
import { uploadDocument, getDocumentUrl, removeDocument } from "@/lib/uploads";
import type { Tables } from "@/integrations/supabase/types";

type DocRow = Tables<"student_documents">;

export function StudentDocuments({ studentId }: { studentId: string }) {
  const { t } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<DocRow[]>([]);
  const [docType, setDocType] = useState("nid");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await supabase
      .from("student_documents")
      .select("*")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false });
    setRows((data as DocRow[]) ?? []);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  const typeLabel = (v: string) =>
    v === "nid"
      ? t("up.docNid")
      : v === "birth_cert"
        ? t("up.docBirth")
        : v === "marksheet"
          ? t("up.docMarksheet")
          : t("up.docOther");

  const handleFile = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("up.tooLarge"));
      return;
    }
    setBusy(true);
    try {
      const { path, fileName } = await uploadDocument(`students/${studentId}`, file);
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from("student_documents").insert({
        student_id: studentId,
        doc_type: docType,
        file_name: fileName,
        file_path: path,
        uploaded_by: userData.user?.id ?? null,
      });
      if (error) throw error;
      toast.success(t("up.uploaded"));
      await load();
    } catch (e) {
      toast.error(t("up.failed"), { description: (e as Error).message });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const open = async (row: DocRow) => {
    try {
      const url = await getDocumentUrl(row.file_path);
      window.open(url, "_blank", "noopener");
    } catch (e) {
      toast.error(t("up.failed"), { description: (e as Error).message });
    }
  };

  const del = async (row: DocRow) => {
    setBusy(true);
    try {
      await removeDocument(row.file_path);
      await supabase.from("student_documents").delete().eq("id", row.id);
      toast.success(t("up.removed"));
      await load();
    } catch (e) {
      toast.error(t("up.failed"), { description: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      <Label className="text-xs font-semibold text-muted-foreground">{t("up.documents")}</Label>
      <div className="flex flex-wrap items-end gap-2">
        <SelectField
          label={t("up.docType")}
          value={docType}
          onChange={setDocType}
          className="w-40"
          options={[
            { value: "nid", label: t("up.docNid") },
            { value: "birth_cert", label: t("up.docBirth") },
            { value: "marksheet", label: t("up.docMarksheet") },
            { value: "other", label: t("up.docOther") },
          ]}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={busy}>
          <Upload className="mr-1.5 h-3.5 w-3.5" />
          {busy ? t("up.uploading") : t("up.uploadDoc")}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />
      </div>

      {rows.length === 0 ? (
        <p className="text-xs text-muted-foreground">{t("up.noDocs")}</p>
      ) : (
        <ul className="space-y-1.5">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-2 rounded-md bg-muted/50 px-2 py-1.5 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                {typeLabel(r.doc_type)}
              </span>
              <span className="truncate">{r.file_name}</span>
              <div className="ml-auto flex shrink-0 gap-1">
                <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => void open(r)}>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive"
                  onClick={() => void del(r)}
                  disabled={busy}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
