import { useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Check, X, UserPlus, Eye, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { StudentDialog } from "@/components/admin/StudentDialog";
import { DeleteButton } from "@/components/admin/DeleteButton";
import {
  useAdmissions,
  useClasses,
  useSections,
  useInvalidateAdmin,
  adminKeys,
  type AdmissionRow,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin/admissions")({
  component: AdmissionsPage,
});

type StatusFilter = "all" | "pending" | "approved" | "rejected" | "converted";

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
  converted: "outline",
};

function AdmissionsPage() {
  const { t, lang } = useApp();
  const invalidate = useInvalidateAdmin();
  const { data: applications = [], isLoading } = useAdmissions();
  const { data: classes = [] } = useClasses();
  const { data: sections = [] } = useSections();

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<StatusFilter>("pending");
  const [detail, setDetail] = useState<AdmissionRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdmissionRow | null>(null);
  const [convertOpen, setConvertOpen] = useState(false);
  const [convertInitial, setConvertInitial] = useState<Record<string, string>>({});
  const convertingId = useRef<string | null>(null);

  const refresh = () => invalidate(adminKeys.admissions);

  const counts = useMemo(() => {
    const c = { all: applications.length, pending: 0, approved: 0, rejected: 0, converted: 0 } as Record<StatusFilter, number>;
    applications.forEach((a) => {
      if (a.status in c) c[a.status as StatusFilter] += 1;
    });
    return c;
  }, [applications]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((a) => {
      if (tab !== "all" && a.status !== tab) return false;
      if (!q) return true;
      return [a.student_name, a.mobile, a.guardian_name, a.class_applied]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [applications, tab, query]);

  const setStatus = async (app: AdmissionRow, status: string, notes?: string | null) => {
    const patch: { status: string; admin_notes?: string | null } = { status };
    if (notes !== undefined) patch.admin_notes = notes;
    const { error } = await supabase
      .from("admission_applications")
      .update(patch)
      .eq("id", app.id);
    if (error) {
      toast.error(t("adm.error"), { description: error.message });
      return false;
    }
    refresh();
    return true;
  };

  const approve = async (app: AdmissionRow) => {
    if (await setStatus(app, "approved")) toast.success(t("adm.approved.toast"));
  };

  const confirmReject = async () => {
    if (!rejectTarget) return;
    if (await setStatus(rejectTarget, "rejected")) toast.success(t("adm.rejected.toast"));
    setRejectTarget(null);
  };

  const matchClassId = (name?: string | null) => {
    if (!name) return "";
    const norm = name.trim().toLowerCase();
    const found = classes.find(
      (c) => c.name?.toLowerCase() === norm || c.name_bn?.toLowerCase() === norm,
    );
    return found?.id ?? "";
  };

  const openConvert = (app: AdmissionRow) => {
    convertingId.current = app.id;
    setConvertInitial({
      full_name: app.student_name ?? "",
      gender: app.gender ?? "",
      date_of_birth: app.date_of_birth ?? "",
      address: app.address ?? "",
      phone: app.mobile ?? "",
      photo_url: app.photo_url ?? "",
      guardian_name: app.guardian_name ?? "",
      guardian_phone: app.mobile ?? "",
      class_id: matchClassId(app.class_applied),
    });
    setConvertOpen(true);
  };

  const onConverted = async () => {
    const id = convertingId.current;
    invalidate(adminKeys.students);
    if (id) {
      const app = applications.find((a) => a.id === id);
      if (app) await setStatus(app, "converted");
    }
    convertingId.current = null;
    toast.success(t("adm.convertedToast"));
  };

  const dateStr = (d: string) =>
    new Date(d).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB");

  return (
    <div>
      <PageHeader title={t("adm.title")} description={t("adm.desc")} />

      <Tabs value={tab} onValueChange={(v) => setTab(v as StatusFilter)} className="mb-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="pending">{t("adm.pending")} ({counts.pending})</TabsTrigger>
          <TabsTrigger value="approved">{t("adm.approved")} ({counts.approved})</TabsTrigger>
          <TabsTrigger value="converted">{t("adm.converted")} ({counts.converted})</TabsTrigger>
          <TabsTrigger value="rejected">{t("adm.rejected")} ({counts.rejected})</TabsTrigger>
          <TabsTrigger value="all">{t("adm.all")} ({counts.all})</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="mb-4">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("adm.search")}
          className="max-w-sm"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("adm.applicant")}</TableHead>
              <TableHead>{t("adm.mobile")}</TableHead>
              <TableHead>{t("adm.classApplied")}</TableHead>
              <TableHead>{t("adm.appliedOn")}</TableHead>
              <TableHead>{t("adm.status")}</TableHead>
              <TableHead className="text-right">{t("adm.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  {t("common.loading")}
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  {t("adm.noData")}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-semibold text-foreground">{a.student_name}</TableCell>
                  <TableCell>{a.mobile}</TableCell>
                  <TableCell>{a.class_applied || "—"}</TableCell>
                  <TableCell>{dateStr(a.created_at)}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[a.status] ?? "secondary"}>
                      {t(`adm.${a.status}`)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" title={t("adm.view")} onClick={() => setDetail(a)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      {a.status === "pending" && (
                        <>
                          <Button variant="ghost" size="icon" title={t("adm.approve")} onClick={() => void approve(a)}>
                            <Check className="h-4 w-4 text-primary" />
                          </Button>
                          <Button variant="ghost" size="icon" title={t("adm.reject")} onClick={() => setRejectTarget(a)}>
                            <X className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                      {a.status === "approved" && (
                        <Button variant="ghost" size="icon" title={t("adm.convert")} onClick={() => openConvert(a)}>
                          <UserPlus className="h-4 w-4 text-primary" />
                        </Button>
                      )}
                      <DeleteButton table="admission_applications" id={a.id} onDeleted={refresh} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Detail dialog */}
      <Dialog open={!!detail} onOpenChange={(v) => !v && setDetail(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("adm.details")}</DialogTitle>
            <DialogDescription>{detail?.student_name}</DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="space-y-4">
              {detail.photo_url && (
                <img
                  src={detail.photo_url}
                  alt={detail.student_name}
                  className="h-28 w-28 rounded-xl border border-border object-cover"
                />
              )}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <Field label={t("adm.studentName")} value={detail.student_name} />
                <Field label={t("adm.guardianName")} value={detail.guardian_name} />
                <Field label={t("adm.mobile")} value={detail.mobile} />
                <Field label={t("adm.classApplied")} value={detail.class_applied} />
                <Field
                  label={t("adm.gender")}
                  value={detail.gender ? t(`adm.${detail.gender}`) : null}
                />
                <Field label={t("adm.dob")} value={detail.date_of_birth} />
                <Field label={t("adm.prevInstitution")} value={detail.previous_institution} />
                <Field label={t("adm.address")} value={detail.address} full />
              </dl>
              {detail.document_url && (
                <a
                  href={detail.document_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  <FileText className="h-4 w-4" /> {t("adm.viewDocument")}
                </a>
              )}
              <NotesEditor
                app={detail}
                onSave={async (notes) => {
                  if (await setStatus(detail, detail.status, notes)) {
                    toast.success(t("adm.notes.toast"));
                    setDetail({ ...detail, admin_notes: notes });
                  }
                }}
              />
            </div>
          )}
          <DialogFooter>
            {detail?.status === "pending" && (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setRejectTarget(detail);
                    setDetail(null);
                  }}
                >
                  <X className="h-4 w-4" /> {t("adm.reject")}
                </Button>
                <Button
                  onClick={async () => {
                    if (detail) await approve(detail);
                    setDetail(null);
                  }}
                >
                  <Check className="h-4 w-4" /> {t("adm.approve")}
                </Button>
              </>
            )}
            {detail?.status === "approved" && (
              <Button
                onClick={() => {
                  if (detail) openConvert(detail);
                  setDetail(null);
                }}
              >
                <UserPlus className="h-4 w-4" /> {t("adm.convert")}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject confirm */}
      <AlertDialog open={!!rejectTarget} onOpenChange={(v) => !v && setRejectTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("adm.rejectConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>{rejectTarget?.student_name}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmReject()}>
              {t("adm.reject")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Convert to student */}
      <StudentDialog
        open={convertOpen}
        onOpenChange={setConvertOpen}
        student={null}
        classes={classes}
        sections={sections}
        initial={convertInitial}
        onSaved={onConverted}
      />
    </div>
  );
}

function Field({ label, value, full }: { label: string; value?: string | null; full?: boolean }) {
  return (
    <div className={full ? "col-span-2" : undefined}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value || "—"}</dd>
    </div>
  );
}

function NotesEditor({ app, onSave }: { app: AdmissionRow; onSave: (notes: string) => Promise<void> }) {
  const { t } = useApp();
  const [notes, setNotes] = useState(app.admin_notes ?? "");
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid gap-1.5">
      <Label>{t("adm.notes")}</Label>
      <Textarea
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder={t("adm.notesPlaceholder")}
      />
      <Button
        variant="outline"
        size="sm"
        className="justify-self-start"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await onSave(notes);
          setBusy(false);
        }}
      >
        {t("adm.saveNotes")}
      </Button>
    </div>
  );
}
