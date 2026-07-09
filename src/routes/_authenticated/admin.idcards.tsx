import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { GraduationCap, Printer } from "lucide-react";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { useStudents, useClasses, useSections } from "@/lib/admin-data";
import type { StudentRow } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/admin/idcards")({
  component: IdCardsPage,
});

function IdCardsPage() {
  const { t, lang, institution } = useApp();
  const localized = useLocalized();
  const { data: students = [] } = useStudents();
  const { data: classes = [] } = useClasses();
  const { data: sections = [] } = useSections();
  const [classId, setClassId] = useState("all");

  const instName = localized(institution, "name") || t("app.name");
  const classMap = useMemo(
    () => Object.fromEntries(classes.map((c) => [c.id, (lang === "bn" ? c.name_bn : c.name) || c.name])),
    [classes, lang],
  );
  const sectionMap = useMemo(
    () => Object.fromEntries(sections.map((s) => [s.id, s.name])),
    [sections],
  );

  const list = useMemo(
    () =>
      students
        .filter((s) => s.status === "active")
        .filter((s) => classId === "all" || s.class_id === classId),
    [students, classId],
  );

  const studentName = (s: StudentRow) =>
    (lang === "bn" ? s.full_name_bn || s.full_name : s.full_name) || s.full_name;

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title={t("idc.title")}
          description={t("idc.desc")}
          action={
            <Button onClick={() => window.print()} disabled={list.length === 0}>
              <Printer className="h-4 w-4" /> {t("idc.print")}
            </Button>
          }
        />
        <div className="mb-6 max-w-xs">
          <Label className="mb-1 block text-sm font-medium">{t("idc.selectClass")}</Label>
          <Select value={classId} onValueChange={setClassId}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("idc.allClasses")}</SelectItem>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {(lang === "bn" ? c.name_bn : c.name) || c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card py-12 text-center text-muted-foreground shadow-card">
          {t("idc.noStudents")}
        </div>
      ) : (
        <div className="print-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => (
            <div
              key={s.id}
              className="id-card overflow-hidden rounded-xl border border-border bg-card shadow-card"
            >
              <div className="flex items-center gap-2 bg-gradient-primary px-3 py-2 text-primary-foreground">
                <GraduationCap className="h-5 w-5 shrink-0" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold leading-tight">{instName}</p>
                  {institution?.eiin && (
                    <p className="text-[10px] opacity-80">EIIN: {institution.eiin}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 p-3">
                <div className="flex flex-col items-center gap-1">
                  {s.photo_url ? (
                    <img
                      src={s.photo_url}
                      alt={studentName(s)}
                      className="h-20 w-16 rounded-md border border-border object-cover"
                    />
                  ) : (
                    <div className="grid h-20 w-16 place-items-center rounded-md border border-border bg-muted text-muted-foreground">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                  )}
                  <div className="rounded bg-white p-0.5">
                    <QRCodeSVG
                      value={JSON.stringify({ id: s.student_code || s.id, roll: s.roll })}
                      size={44}
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1 text-xs">
                  <p className="truncate text-sm font-bold text-foreground">{studentName(s)}</p>
                  <dl className="mt-1 space-y-0.5 text-muted-foreground">
                    <Row label={t("idc.idLabel")} value={s.student_code || "—"} />
                    <Row label={t("idc.roll")} value={s.roll || "—"} />
                    <Row
                      label={t("idc.class")}
                      value={[classMap[s.class_id ?? ""], sectionMap[s.section_id ?? ""]]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    />
                    <Row label={t("idc.blood")} value={s.blood_group || "—"} />
                    {institution?.academic_year && (
                      <Row label={t("idc.session")} value={institution.academic_year} />
                    )}
                  </dl>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-1">
      <dt className="shrink-0 font-semibold text-foreground/70">{label}:</dt>
      <dd className="truncate">{value}</dd>
    </div>
  );
}
