import { useEffect, useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import type { ClassRow, SubjectRow } from "@/lib/admin-data";
import { SUBJECT_PRESETS, type PresetLevel } from "@/lib/subject-presets";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SelectField } from "@/components/admin/fields";

export function SubjectPresetDialog({
  open,
  onOpenChange,
  classes,
  existing,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  classes: ClassRow[];
  existing: SubjectRow[];
  onSaved: () => void;
}) {
  const { t, lang } = useApp();
  const [classId, setClassId] = useState("");
  const [level, setLevel] = useState<PresetLevel | "">("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setClassId("");
    setLevel("");
    setSelected(new Set());
    setConfirmOpen(false);
  }, [open]);

  const classOptions = classes.map((c) => ({
    value: c.id,
    label: (lang === "bn" ? c.name_bn : c.name) || c.name,
  }));

  const levelOptions: { value: PresetLevel; label: string }[] = [
    { value: "primary", label: t("am.levelPrimary") },
    { value: "secondary", label: t("am.levelSecondary") },
    { value: "college", label: t("am.levelCollege") },
  ];

  const presets = level ? SUBJECT_PRESETS[level] : [];

  // Names already present for the chosen class (to avoid duplicates)
  const existingNames = useMemo(() => {
    const set = new Set<string>();
    existing
      .filter((s) => s.class_id === classId)
      .forEach((s) => set.add(s.name.trim().toLowerCase()));
    return set;
  }, [existing, classId]);

  const selectableKeys = presets
    .filter((p) => !existingNames.has(p.name.trim().toLowerCase()))
    .map((p) => p.name);

  // How many of the current preset already exist in this class
  const duplicateCount = useMemo(() => {
    if (!classId || !level) return 0;
    return presets.filter((p) => existingNames.has(p.name.trim().toLowerCase())).length;
  }, [presets, existingNames, classId, level]);

  const allExist = level && classId && presets.length > 0 && selectableKeys.length === 0;

  const toggle = (name: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const selectAll = () => setSelected(new Set(selectableKeys));
  const clearAll = () => setSelected(new Set());

  // Rows that will actually be inserted (selected AND not already existing)
  const rowsToAdd = useMemo(
    () =>
      presets.filter(
        (p) => selected.has(p.name) && !existingNames.has(p.name.trim().toLowerCase()),
      ),
    [presets, selected, existingNames],
  );

  const requestSave = () => {
    if (!classId) return toast.error(t("am.presetSelectClassFirst"));
    if (rowsToAdd.length === 0) return toast.error(t("am.presetNoneSelected"));
    setConfirmOpen(true);
  };

  const save = async () => {
    if (rowsToAdd.length === 0) return;
    setBusy(true);
    const payload = rowsToAdd.map((p) => ({
      class_id: classId,
      name: p.name,
      name_bn: p.name_bn,
      code: p.code ?? null,
      full_marks: p.full_marks ?? 100,
      pass_marks: p.pass_marks ?? 33,
      is_optional: p.is_optional ?? false,
    }));
    const { error } = await supabase.from("subjects").insert(payload);
    setBusy(false);
    setConfirmOpen(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(`${rowsToAdd.length} ${t("am.presetAdded")}`);
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("am.presetTitle")}</DialogTitle>
          <p className="text-sm text-muted-foreground">{t("am.presetDesc")}</p>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label={t("am.class")}
            value={classId}
            onChange={setClassId}
            options={classOptions}
            placeholder={t("am.selectClass")}
          />
          <SelectField
            label={t("am.presetLevel")}
            value={level}
            onChange={(v) => {
              setLevel(v as PresetLevel);
              setSelected(new Set());
            }}
            options={levelOptions}
            placeholder={t("am.selectLevel")}
          />
        </div>

        {level && (
          <>
            {/* Duplicate awareness banner */}
            {classId && duplicateCount > 0 && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>{duplicateCount}</strong> {t("am.presetDuplicateWarn")}
                </span>
              </div>
            )}

            {allExist ? (
              <div className="rounded-xl border border-border bg-muted/40 px-3 py-6 text-center text-sm text-muted-foreground">
                {t("am.presetAllExist")}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {selected.size}/{selectableKeys.length}
                  </span>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={selectAll}>
                      {t("am.selectAll")}
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={clearAll}>
                      {t("am.clearAll")}
                    </Button>
                  </div>
                </div>

                <div className="max-h-72 space-y-1 overflow-y-auto rounded-xl border border-border p-2">
                  {presets.map((p) => {
                    const already = existingNames.has(p.name.trim().toLowerCase());
                    const checked = selected.has(p.name);
                    return (
                      <label
                        key={p.name}
                        className={`flex items-center gap-3 rounded-lg px-2 py-2 text-sm ${
                          already ? "opacity-50" : "cursor-pointer hover:bg-muted/60"
                        }`}
                      >
                        <Checkbox
                          checked={checked}
                          disabled={already}
                          onCheckedChange={() => toggle(p.name)}
                        />
                        <span className="flex-1 font-medium text-foreground">
                          {lang === "bn" ? p.name_bn : p.name}
                        </span>
                        {p.is_optional && (
                          <Badge variant="secondary">{t("am.optional")}</Badge>
                        )}
                        {already && <Badge variant="outline">✓</Badge>}
                      </label>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("am.cancel")}
          </Button>
          <Button onClick={requestSave} disabled={busy || rowsToAdd.length === 0}>
            {busy ? t("am.saving") : t("am.addSelected")}
          </Button>
        </DialogFooter>
      </DialogContent>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("am.presetConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("am.presetConfirmDesc")}</AlertDialogDescription>
          </AlertDialogHeader>

          <div className="max-h-48 overflow-y-auto rounded-lg border border-border p-2 text-sm">
            <ul className="space-y-1">
              {rowsToAdd.map((p) => (
                <li key={p.name} className="flex items-center gap-2">
                  <span className="text-primary">•</span>
                  <span className="font-medium text-foreground">
                    {lang === "bn" ? p.name_bn : p.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {duplicateCount > 0 && (
            <p className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              {duplicateCount} {t("am.presetDuplicateWarn")}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t("am.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); void save(); }} disabled={busy}>
              {busy ? t("am.saving") : `${t("am.presetConfirmAdd")} (${rowsToAdd.length})`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
