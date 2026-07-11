import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp, useLocalized } from "@/lib/app-settings";
import { uploadSyllabusFile } from "@/lib/uploads";
import type {
  ClassRow,
  SectionRow,
  SubjectRow,
  TeacherRow,
  GroupRow,
  AcademicYearRow,
  ShiftRow,
  RoutineSlotRow,
  TeacherAssignmentRow,
  SyllabusRow,
} from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextField, SelectField, SwitchField, TextAreaField } from "@/components/admin/fields";

const DAY_KEYS = ["ac.d0", "ac.d1", "ac.d2", "ac.d3", "ac.d4", "ac.d5", "ac.d6"] as const;

function classLabel(c: ClassRow, lang: string) {
  return (lang === "bn" ? c.name_bn : c.name) || c.name;
}

/* ---------------- Group ---------------- */
export function GroupDialog({
  open,
  onOpenChange,
  record,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: GroupRow | null;
  onSaved: () => void;
}) {
  const { t } = useApp();
  const [name, setName] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(record?.name ?? "");
    setNameBn(record?.name_bn ?? "");
    setSortOrder(String(record?.sort_order ?? 0));
  }, [open, record]);

  const save = async () => {
    if (!name.trim()) return toast.error(t("am.requiredName"));
    setBusy(true);
    const payload = { name, name_bn: nameBn || null, sort_order: Number(sortOrder) || 0 };
    const { error } = record
      ? await supabase.from("groups").update(payload).eq("id", record.id)
      : await supabase.from("groups").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("ac.addGroup")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <TextField label={t("am.name")} value={name} onChange={setName} />
          <TextField label={t("am.nameBn")} value={nameBn} onChange={setNameBn} />
          <TextField label={t("am.sortOrder")} type="number" value={sortOrder} onChange={setSortOrder} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("am.cancel")}</Button>
          <Button onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("am.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Academic Year ---------------- */
export function YearDialog({
  open,
  onOpenChange,
  record,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: AcademicYearRow | null;
  onSaved: () => void;
}) {
  const { t } = useApp();
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(record?.name ?? "");
    setStartDate(record?.start_date ?? "");
    setEndDate(record?.end_date ?? "");
    setIsCurrent(record?.is_current ?? false);
  }, [open, record]);

  const save = async () => {
    if (!name.trim()) return toast.error(t("am.requiredName"));
    setBusy(true);
    const payload = {
      name,
      start_date: startDate || null,
      end_date: endDate || null,
      is_current: isCurrent,
    };
    // Only one current year at a time.
    if (isCurrent) {
      await supabase.from("academic_years").update({ is_current: false }).neq("id", record?.id ?? "00000000-0000-0000-0000-000000000000");
    }
    const { error } = record
      ? await supabase.from("academic_years").update(payload).eq("id", record.id)
      : await supabase.from("academic_years").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("ac.addYear")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label={t("am.name")} value={name} onChange={setName} className="sm:col-span-2" placeholder="2026" />
          <TextField label={t("ac.startDate")} type="date" value={startDate} onChange={setStartDate} />
          <TextField label={t("ac.endDate")} type="date" value={endDate} onChange={setEndDate} />
          <SwitchField label={t("ac.isCurrent")} checked={isCurrent} onChange={setIsCurrent} className="sm:col-span-2" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("am.cancel")}</Button>
          <Button onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("am.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Shift ---------------- */
export function ShiftDialog({
  open,
  onOpenChange,
  record,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: ShiftRow | null;
  onSaved: () => void;
}) {
  const { t } = useApp();
  const [name, setName] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(record?.name ?? "");
    setNameBn(record?.name_bn ?? "");
    setStartTime(record?.start_time ?? "");
    setEndTime(record?.end_time ?? "");
  }, [open, record]);

  const save = async () => {
    if (!name.trim()) return toast.error(t("am.requiredName"));
    setBusy(true);
    const payload = {
      name,
      name_bn: nameBn || null,
      start_time: startTime || null,
      end_time: endTime || null,
    };
    const { error } = record
      ? await supabase.from("shifts").update(payload).eq("id", record.id)
      : await supabase.from("shifts").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("ac.addShift")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label={t("am.name")} value={name} onChange={setName} />
          <TextField label={t("am.nameBn")} value={nameBn} onChange={setNameBn} />
          <TextField label={t("ac.startTime")} type="time" value={startTime} onChange={setStartTime} />
          <TextField label={t("ac.endTime")} type="time" value={endTime} onChange={setEndTime} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("am.cancel")}</Button>
          <Button onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("am.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Routine Slot ---------------- */
export function RoutineDialog({
  open,
  onOpenChange,
  record,
  classes,
  sections,
  subjects,
  teachers,
  defaultClassId,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: RoutineSlotRow | null;
  classes: ClassRow[];
  sections: SectionRow[];
  subjects: SubjectRow[];
  teachers: TeacherRow[];
  defaultClassId?: string;
  onSaved: () => void;
}) {
  const { t, lang } = useApp();
  const localized = useLocalized();
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [day, setDay] = useState("0");
  const [period, setPeriod] = useState("1");
  const [subjectId, setSubjectId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [room, setRoom] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setClassId(record?.class_id ?? defaultClassId ?? "");
    setSectionId(record?.section_id ?? "");
    setDay(String(record?.day_of_week ?? 0));
    setPeriod(String(record?.period_no ?? 1));
    setSubjectId(record?.subject_id ?? "");
    setTeacherId(record?.teacher_id ?? "");
    setStartTime(record?.start_time ?? "");
    setEndTime(record?.end_time ?? "");
    setRoom(record?.room ?? "");
  }, [open, record, defaultClassId]);

  const classOptions = classes.map((c) => ({ value: c.id, label: classLabel(c, lang) }));
  const sectionOptions = [
    { value: "", label: t("ac.allSections") },
    ...sections.filter((s) => !classId || s.class_id === classId).map((s) => ({ value: s.id, label: s.name })),
  ];
  const subjectOptions = subjects
    .filter((s) => !classId || s.class_id === classId || !s.class_id)
    .map((s) => ({ value: s.id, label: localized(s, "name") || s.name }));
  const teacherOptions = teachers.map((tc) => ({
    value: tc.id,
    label: (lang === "bn" ? tc.full_name_bn : tc.full_name) || tc.full_name,
  }));
  const dayOptions = DAY_KEYS.map((k, i) => ({ value: String(i), label: t(k) }));

  const save = async () => {
    if (!classId) return toast.error(t("ac.selectClass"));
    setBusy(true);
    const payload = {
      class_id: classId,
      section_id: sectionId || null,
      day_of_week: Number(day),
      period_no: Number(period) || 1,
      subject_id: subjectId || null,
      teacher_id: teacherId || null,
      start_time: startTime || null,
      end_time: endTime || null,
      room: room || null,
    };
    const { error } = record
      ? await supabase.from("routine_slots").update(payload).eq("id", record.id)
      : await supabase.from("routine_slots").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("ac.addSlot")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField label={t("am.class")} value={classId} onChange={setClassId} options={classOptions} placeholder={t("ac.selectClass")} />
          <SelectField label={t("am.section")} value={sectionId} onChange={setSectionId} options={sectionOptions} placeholder={t("ac.allSections")} />
          <SelectField label={t("ac.day")} value={day} onChange={setDay} options={dayOptions} />
          <TextField label={t("ac.period")} type="number" value={period} onChange={setPeriod} />
          <SelectField label={t("ac.subject")} value={subjectId} onChange={setSubjectId} options={subjectOptions} placeholder={t("ac.selectSubject")} />
          <SelectField label={t("ac.teacher")} value={teacherId} onChange={setTeacherId} options={teacherOptions} placeholder={t("ac.selectTeacher")} />
          <TextField label={t("ac.startTime")} type="time" value={startTime} onChange={setStartTime} />
          <TextField label={t("ac.endTime")} type="time" value={endTime} onChange={setEndTime} />
          <TextField label={t("ac.room")} value={room} onChange={setRoom} className="sm:col-span-2" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("am.cancel")}</Button>
          <Button onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("am.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Teacher Assignment ---------------- */
export function AssignmentDialog({
  open,
  onOpenChange,
  record,
  classes,
  sections,
  subjects,
  teachers,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: TeacherAssignmentRow | null;
  classes: ClassRow[];
  sections: SectionRow[];
  subjects: SubjectRow[];
  teachers: TeacherRow[];
  onSaved: () => void;
}) {
  const { t, lang } = useApp();
  const localized = useLocalized();
  const [teacherId, setTeacherId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTeacherId(record?.teacher_id ?? "");
    setSubjectId(record?.subject_id ?? "");
    setClassId(record?.class_id ?? "");
    setSectionId(record?.section_id ?? "");
  }, [open, record]);

  const teacherOptions = teachers.map((tc) => ({
    value: tc.id,
    label: (lang === "bn" ? tc.full_name_bn : tc.full_name) || tc.full_name,
  }));
  const classOptions = classes.map((c) => ({ value: c.id, label: classLabel(c, lang) }));
  const sectionOptions = [
    { value: "", label: t("ac.allSections") },
    ...sections.filter((s) => !classId || s.class_id === classId).map((s) => ({ value: s.id, label: s.name })),
  ];
  const subjectOptions = subjects
    .filter((s) => !classId || s.class_id === classId || !s.class_id)
    .map((s) => ({ value: s.id, label: localized(s, "name") || s.name }));

  const save = async () => {
    if (!teacherId) return toast.error(t("ac.selectTeacher"));
    setBusy(true);
    const payload = {
      teacher_id: teacherId,
      subject_id: subjectId || null,
      class_id: classId || null,
      section_id: sectionId || null,
    };
    const { error } = record
      ? await supabase.from("teacher_assignments").update(payload).eq("id", record.id)
      : await supabase.from("teacher_assignments").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("ac.addAssignment")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField label={t("ac.teacher")} value={teacherId} onChange={setTeacherId} options={teacherOptions} placeholder={t("ac.selectTeacher")} className="sm:col-span-2" />
          <SelectField label={t("am.class")} value={classId} onChange={setClassId} options={classOptions} placeholder={t("ac.selectClass")} />
          <SelectField label={t("am.section")} value={sectionId} onChange={setSectionId} options={sectionOptions} placeholder={t("ac.allSections")} />
          <SelectField label={t("ac.subject")} value={subjectId} onChange={setSubjectId} options={subjectOptions} placeholder={t("ac.selectSubject")} className="sm:col-span-2" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("am.cancel")}</Button>
          <Button onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("am.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Syllabus ---------------- */
export function SyllabusDialog({
  open,
  onOpenChange,
  record,
  classes,
  subjects,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: SyllabusRow | null;
  classes: ClassRow[];
  subjects: SubjectRow[];
  onSaved: () => void;
}) {
  const { t, lang } = useApp();
  const localized = useLocalized();
  const fileRef = useRef<HTMLInputElement>(null);
  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setClassId(record?.class_id ?? "");
    setSubjectId(record?.subject_id ?? "");
    setTitle(record?.title ?? "");
    setDescription(record?.description ?? "");
    setFileUrl(record?.file_url ?? "");
  }, [open, record]);

  const classOptions = classes.map((c) => ({ value: c.id, label: classLabel(c, lang) }));
  const subjectOptions = subjects
    .filter((s) => !classId || s.class_id === classId || !s.class_id)
    .map((s) => ({ value: s.id, label: localized(s, "name") || s.name }));

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadSyllabusFile(file);
      setFileUrl(url);
      toast.success(t("am.saved"));
    } catch (e) {
      toast.error(t("am.error"), { description: (e as Error).message });
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!title.trim()) return toast.error(t("am.requiredName"));
    setBusy(true);
    const payload = {
      class_id: classId || null,
      subject_id: subjectId || null,
      title,
      description: description || null,
      file_url: fileUrl || null,
    };
    const { error } = record
      ? await supabase.from("syllabus").update(payload).eq("id", record.id)
      : await supabase.from("syllabus").insert(payload);
    setBusy(false);
    if (error) return toast.error(t("am.error"), { description: error.message });
    toast.success(t("am.saved"));
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{record ? t("am.edit") : t("ac.addSyllabus")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField label={t("am.class")} value={classId} onChange={setClassId} options={classOptions} placeholder={t("ac.selectClass")} />
          <SelectField label={t("ac.subject")} value={subjectId} onChange={setSubjectId} options={subjectOptions} placeholder={t("ac.selectSubject")} />
          <TextField label={t("ac.title")} value={title} onChange={setTitle} className="sm:col-span-2" />
          <TextAreaField label={t("ac.description")} value={description} onChange={setDescription} className="sm:col-span-2" />
          <div className="sm:col-span-2 space-y-2">
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx,image/*"
              className="hidden"
              onChange={(e) => void onFile(e.target.files?.[0])}
            />
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
                {uploading ? t("ac.uploading") : t("ac.uploadFile")}
              </Button>
              {fileUrl && (
                <a href={fileUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary underline">
                  {t("ac.viewFile")}
                </a>
              )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("am.cancel")}</Button>
          <Button onClick={() => void save()} disabled={busy}>{busy ? t("am.saving") : t("am.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
