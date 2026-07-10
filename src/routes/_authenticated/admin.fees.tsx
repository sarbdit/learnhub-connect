import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, Wallet, Receipt, Printer, Download, AlertCircle } from "lucide-react";

import { toast } from "sonner";
import { useApp, useLocalized } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { FeeTypeDialog } from "@/components/admin/FeeTypeDialog";
import { FeePaymentDialog } from "@/components/admin/FeePaymentDialog";
import {
  useFeeTypes,
  useFeePayments,
  useStudents,
  useClasses,
  useInvalidateAdmin,
  adminKeys,
  type FeeTypeRow,
  type FeePaymentRow,
  type StudentRow,
} from "@/lib/admin-data";
import { formatMoney, sumBy } from "@/lib/format";
import { printHtml, esc } from "@/lib/print";
import { downloadCsv } from "@/lib/csv";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin/fees")({
  component: FeesPage,
});

function StatCard({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <p className={`mt-1 text-2xl font-extrabold ${tone ?? "text-foreground"}`}>{value}</p>
    </div>
  );
}

function FeesPage() {
  const { t, lang, institution } = useApp();
  const localized = useLocalized();
  const invalidate = useInvalidateAdmin();
  const { data: feeTypes = [] } = useFeeTypes();
  const { data: payments = [], isLoading } = useFeePayments();
  const { data: students = [] } = useStudents();
  const { data: classes = [] } = useClasses();

  const [payDialog, setPayDialog] = useState(false);
  const [editPay, setEditPay] = useState<FeePaymentRow | null>(null);
  const [prefillStudentId, setPrefillStudentId] = useState<string | null>(null);
  const [typeDialog, setTypeDialog] = useState(false);
  const [editType, setEditType] = useState<FeeTypeRow | null>(null);

  const studentById = useMemo(
    () => new Map(students.map((s) => [s.id, s])),
    [students],
  );
  const studentName = (s?: StudentRow) =>
    s ? (lang === "bn" ? s.full_name_bn || s.full_name : s.full_name) || s.full_name : "—";
  const studentMap = useMemo(
    () => Object.fromEntries(students.map((s) => [s.id, studentName(s)])),
    [students, lang],
  );
  const classMap = useMemo(
    () => Object.fromEntries(classes.map((c) => [c.id, (lang === "bn" ? c.name_bn : c.name) || c.name])),
    [classes, lang],
  );

  const totalCollected = sumBy(payments, (p) => p.paid_amount);

  // Per-payment due, aggregated by student.
  const dueRows = useMemo(() => {
    const map = new Map<
      string,
      { student?: StudentRow; billed: number; discount: number; paid: number; due: number }
    >();
    for (const p of payments) {
      const sid = p.student_id ?? "";
      const billed = Number(p.amount) || 0;
      const discount = Number(p.discount) || 0;
      const paid = Number(p.paid_amount) || 0;
      const entry =
        map.get(sid) ?? { student: studentById.get(sid), billed: 0, discount: 0, paid: 0, due: 0 };
      entry.billed += billed;
      entry.discount += discount;
      entry.paid += paid;
      entry.due += Math.max(0, billed - discount - paid);
      map.set(sid, entry);
    }
    return Array.from(map.values())
      .filter((r) => r.due > 0.0001)
      .sort((a, b) => b.due - a.due);
  }, [payments, studentById]);

  const totalDue = dueRows.reduce((acc, r) => acc + r.due, 0);

  const refreshPay = () => invalidate(adminKeys.feePayments);
  const refreshType = () => invalidate(adminKeys.feeTypes);


  const instName = localized(institution, "name") || t("app.name");
  const methodLabel = (m: string) =>
    ({ cash: t("fin.cash"), bkash: t("fin.bkash"), bank: t("fin.bank"), card: t("fin.card") } as Record<string, string>)[m] || m;

  const printReceipt = (p: FeePaymentRow) => {
    const s = studentById.get(p.student_id ?? "");
    const cls = classMap[s?.class_id ?? ""] || "—";
    const amount = Number(p.amount) || 0;
    const discount = Number(p.discount) || 0;
    const paid = Number(p.paid_amount) || 0;
    const due = Math.max(0, amount - discount - paid);
    const logo = institution?.logo_url
      ? `<img class="logo" src="${esc(institution.logo_url)}" alt="" />`
      : `<div class="logo-fallback">${esc(instName.charAt(0) || "S")}</div>`;
    const contact = [institution?.phone, institution?.email].filter(Boolean).map(esc).join(" · ");

    const body = `
      <div class="card">
        <div class="head">
          ${logo}
          <div>
            <h1>${esc(instName)}</h1>
            ${institution?.address ? `<p>${esc(institution.address)}</p>` : ""}
            ${contact ? `<p>${contact}</p>` : ""}
            ${institution?.eiin ? `<p>EIIN: ${esc(institution.eiin)}</p>` : ""}
          </div>
        </div>
        <div class="doc-title">${esc(t("fin.receipt"))}</div>
        <div class="meta">
          <span><b>${esc(t("fin.receiptNo"))}:</b> ${esc(p.receipt_no || "—")}</span>
          <span><b>${esc(t("fin.paymentDate"))}:</b> ${esc(p.payment_date || "")}</span>
        </div>
        <div class="meta">
          <span><b>${esc(t("fin.student"))}:</b> ${esc(studentName(s))}${s?.student_code ? ` (${esc(s.student_code)})` : ""}</span>
          <span><b>${esc(t("am.class"))}:</b> ${esc(cls)}${s?.roll ? ` · ${esc(t("am.roll"))} ${esc(s.roll)}` : ""}</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>${esc(t("fin.title"))}</th>
              <th>${esc(t("fin.month"))}</th>
              <th class="num">${esc(t("fin.amount"))}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${esc(p.title || "—")}</td>
              <td>${esc(p.month || "—")}</td>
              <td class="num">${esc(formatMoney(amount))}</td>
            </tr>
          </tbody>
        </table>
        <div class="totals">
          ${discount > 0 ? `<div class="row"><span>${esc(t("fin.discount"))}</span><span>- ${esc(formatMoney(discount))}</span></div>` : ""}
          <div class="row"><span>${esc(t("fin.paidAmount"))}</span><span>${esc(formatMoney(paid))}</span></div>
          ${due > 0 ? `<div class="row"><span>${esc(t("fin.due"))}</span><span>${esc(formatMoney(due))}</span></div>` : ""}
          <div class="row grand"><span>${esc(t("fin.method"))}: ${esc(methodLabel(p.method))}</span><span>${esc(formatMoney(paid))}</span></div>
        </div>
        ${p.note ? `<div class="meta" style="margin-top:12px"><span><b>${esc(t("fin.note"))}:</b> ${esc(p.note)}</span></div>` : ""}
        <div class="sign">
          <div class="line">${esc(t("fin.receivedBy"))}</div>
          <div class="line">${esc(t("fin.signature"))}</div>
        </div>
        <div class="foot">${esc(t("fin.printedOn"))}: ${esc(new Date().toLocaleString())}</div>
      </div>`;
    printHtml(`${t("fin.receipt")} ${p.receipt_no ?? ""}`, body);
  };

  const exportPayments = () => {
    if (payments.length === 0) {
      toast.error(t("am.noData"));
      return;
    }
    downloadCsv(
      `fee-payments-${new Date().toISOString().slice(0, 10)}`,
      payments,
      [
        { header: "Receipt No", pick: (r) => r.receipt_no },
        { header: "Date", pick: (r) => r.payment_date },
        { header: "Student", pick: (r) => studentMap[r.student_id ?? ""] ?? "" },
        { header: "Title", pick: (r) => r.title },
        { header: "Month", pick: (r) => r.month },
        { header: "Amount", pick: (r) => r.amount },
        { header: "Discount", pick: (r) => r.discount },
        { header: "Paid", pick: (r) => r.paid_amount },
        { header: "Method", pick: (r) => r.method },
        { header: "Status", pick: (r) => r.status },
      ],
    );
  };

  const exportDue = () => {
    if (dueRows.length === 0) {
      toast.error(t("fin.noDue"));
      return;
    }
    downloadCsv(
      `due-report-${new Date().toISOString().slice(0, 10)}`,
      dueRows,
      [
        { header: "Student", pick: (r) => studentName(r.student) },
        { header: "Code", pick: (r) => r.student?.student_code ?? "" },
        { header: "Class", pick: (r) => classMap[r.student?.class_id ?? ""] ?? "" },
        { header: "Roll", pick: (r) => r.student?.roll ?? "" },
        { header: "Guardian Phone", pick: (r) => r.student?.guardian_phone ?? "" },
        { header: "Billed", pick: (r) => r.billed },
        { header: "Discount", pick: (r) => r.discount },
        { header: "Paid", pick: (r) => r.paid },
        { header: "Due", pick: (r) => r.due },
      ],
    );
  };

  const printDueReport = () => {
    if (dueRows.length === 0) {
      toast.error(t("fin.noDue"));
      return;
    }
    const logo = institution?.logo_url
      ? `<img class="logo" src="${esc(institution.logo_url)}" alt="" />`
      : `<div class="logo-fallback">${esc(instName.charAt(0) || "S")}</div>`;
    const contact = [institution?.phone, institution?.email].filter(Boolean).map(esc).join(" · ");

    const rows = dueRows
      .map((r, i) => {
        const s = r.student;
        return `<tr>
          <td class="num">${i + 1}</td>
          <td>${esc(studentName(s))}${s?.student_code ? ` <span style="color:#64748b">(${esc(s.student_code)})</span>` : ""}</td>
          <td>${esc(classMap[s?.class_id ?? ""] || "—")}</td>
          <td>${esc(s?.roll || "—")}</td>
          <td>${esc(s?.guardian_phone || "—")}</td>
          <td class="num">${esc(formatMoney(r.billed - r.discount))}</td>
          <td class="num">${esc(formatMoney(r.paid))}</td>
          <td class="num" style="font-weight:800;color:#b91c1c">${esc(formatMoney(r.due))}</td>
        </tr>`;
      })
      .join("");

    const body = `
      <div class="card">
        <div class="head">
          ${logo}
          <div>
            <h1>${esc(instName)}</h1>
            ${institution?.address ? `<p>${esc(institution.address)}</p>` : ""}
            ${contact ? `<p>${contact}</p>` : ""}
            ${institution?.eiin ? `<p>EIIN: ${esc(institution.eiin)}</p>` : ""}
          </div>
        </div>
        <div class="doc-title">${esc(t("fin.dueReport"))}</div>
        <div class="meta">
          <span><b>${esc(t("fin.dueStudents"))}:</b> ${dueRows.length}</span>
          <span><b>${esc(t("fin.printedOn"))}:</b> ${esc(new Date().toLocaleString())}</span>
        </div>
        <table>
          <thead>
            <tr>
              <th class="num">${esc(t("fin.serial"))}</th>
              <th>${esc(t("fin.student"))}</th>
              <th>${esc(t("am.class"))}</th>
              <th>${esc(t("fin.roll"))}</th>
              <th>${esc(t("fin.guardianPhone"))}</th>
              <th class="num">${esc(t("fin.totalBilled"))}</th>
              <th class="num">${esc(t("fin.paidAmount"))}</th>
              <th class="num">${esc(t("fin.due"))}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr>
              <td colspan="7" style="text-align:right">${esc(t("fin.grandTotalDue"))}</td>
              <td class="num" style="color:#b91c1c">${esc(formatMoney(totalDue))}</td>
            </tr>
          </tfoot>
        </table>
        <div class="foot">${esc(instName)} · ${esc(t("fin.dueReport"))}</div>
      </div>`;
    printHtml(t("fin.dueReport"), body);
  };

  const collectDueFor = (s?: StudentRow) => {
    if (!s) return;
    setEditPay(null);
    setPrefillStudentId(s.id);
    setPayDialog(true);
  };


  return (
    <div>
      <PageHeader title={t("fin.fees")} description={t("fin.feesDesc")} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("fin.totalCollected")} value={formatMoney(totalCollected)} tone="text-success" />
        <StatCard label={t("fin.totalDue")} value={formatMoney(totalDue)} tone="text-destructive" />
        <StatCard label={t("fin.collections")} value={String(payments.length)} />
        <StatCard label={t("fin.feeTypes")} value={String(feeTypes.length)} />
      </div>

      <Tabs defaultValue="collections">
        <TabsList>
          <TabsTrigger value="collections">
            <Receipt className="h-4 w-4" /> {t("fin.collections")}
          </TabsTrigger>
          <TabsTrigger value="due">
            <AlertCircle className="h-4 w-4" /> {t("fin.dueReport")}
          </TabsTrigger>
          <TabsTrigger value="types">
            <Wallet className="h-4 w-4" /> {t("fin.feeTypes")}
          </TabsTrigger>
        </TabsList>


        <TabsContent value="collections">
          <div className="mb-4 flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={exportPayments} disabled={payments.length === 0}>
              <Download className="h-4 w-4" /> {t("fin.exportCsv")}
            </Button>
            <Button onClick={() => { setEditPay(null); setPrefillStudentId(null); setPayDialog(true); }}>
              <Plus className="h-4 w-4" /> {t("fin.collectFee")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("fin.receiptNo")}</TableHead>
                  <TableHead>{t("fin.student")}</TableHead>
                  <TableHead>{t("fin.title")}</TableHead>
                  <TableHead>{t("fin.month")}</TableHead>
                  <TableHead>{t("fin.paidAmount")}</TableHead>
                  <TableHead>{t("fin.method")}</TableHead>
                  <TableHead>{t("am.status")}</TableHead>
                  <TableHead>{t("fin.paymentDate")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={9} className="py-10 text-center text-muted-foreground">{t("common.loading")}</TableCell></TableRow>
                ) : payments.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="py-10 text-center text-muted-foreground">{t("am.noData")}</TableCell></TableRow>
                ) : (
                  payments.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-xs">{p.receipt_no || "—"}</TableCell>
                      <TableCell className="font-semibold text-foreground">{studentMap[p.student_id ?? ""] ?? "—"}</TableCell>
                      <TableCell>{p.title}</TableCell>
                      <TableCell>{p.month || "—"}</TableCell>
                      <TableCell className="font-semibold">{formatMoney(p.paid_amount)}</TableCell>
                      <TableCell className="capitalize">{p.method}</TableCell>
                      <TableCell>
                        <Badge variant={p.status === "paid" ? "default" : p.status === "partial" ? "secondary" : "destructive"}>
                          {t(`fin.${p.status}`)}
                        </Badge>
                      </TableCell>
                      <TableCell>{p.payment_date}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" title={t("fin.printReceipt")} onClick={() => printReceipt(p)}>
                          <Printer className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { setEditPay(p); setPayDialog(true); }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <DeleteButton table="fee_payments" id={p.id} onDeleted={refreshPay} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="due">
          <div className="mb-4 flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={printDueReport} disabled={dueRows.length === 0}>
              <Printer className="h-4 w-4" /> {t("fin.printReport")}
            </Button>
            <Button variant="outline" onClick={exportDue} disabled={dueRows.length === 0}>
              <Download className="h-4 w-4" /> {t("fin.exportCsv")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("fin.student")}</TableHead>
                  <TableHead>{t("am.class")}</TableHead>
                  <TableHead>{t("fin.totalBilled")}</TableHead>
                  <TableHead>{t("fin.paidAmount")}</TableHead>
                  <TableHead>{t("fin.due")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">{t("common.loading")}</TableCell></TableRow>
                ) : dueRows.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">{t("fin.noDue")}</TableCell></TableRow>
                ) : (
                  dueRows.map((r) => (
                    <TableRow key={r.student?.id ?? Math.random()}>
                      <TableCell className="font-semibold text-foreground">
                        {studentName(r.student)}
                        {r.student?.student_code ? <span className="ml-1 font-mono text-xs text-muted-foreground">({r.student.student_code})</span> : null}
                      </TableCell>
                      <TableCell>{classMap[r.student?.class_id ?? ""] || "—"}</TableCell>
                      <TableCell>{formatMoney(r.billed - r.discount)}</TableCell>
                      <TableCell className="font-semibold">{formatMoney(r.paid)}</TableCell>
                      <TableCell className="font-bold text-destructive">{formatMoney(r.due)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => collectDueFor(r.student)}>
                          <Plus className="h-4 w-4" /> {t("fin.collectDue")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>



        <TabsContent value="types">
          <div className="mb-4 flex justify-end">
            <Button onClick={() => { setEditType(null); setTypeDialog(true); }}>
              <Plus className="h-4 w-4" /> {t("fin.addFeeType")}
            </Button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("am.name")}</TableHead>
                  <TableHead>{t("am.class")}</TableHead>
                  <TableHead>{t("fin.frequency")}</TableHead>
                  <TableHead>{t("fin.amount")}</TableHead>
                  <TableHead>{t("am.status")}</TableHead>
                  <TableHead className="text-right">{t("am.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {feeTypes.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">{t("am.noData")}</TableCell></TableRow>
                ) : (
                  feeTypes.map((f) => (
                    <TableRow key={f.id}>
                      <TableCell className="font-semibold text-foreground">{localized(f, "name") || f.name}</TableCell>
                      <TableCell>{f.class_id ? classMap[f.class_id] : t("am.allClasses")}</TableCell>
                      <TableCell>{t(f.frequency === "one_time" ? "fin.oneTime" : f.frequency === "yearly" ? "fin.yearly" : "fin.monthly")}</TableCell>
                      <TableCell className="font-semibold">{formatMoney(f.amount)}</TableCell>
                      <TableCell>
                        <Badge variant={f.is_active ? "default" : "secondary"}>{f.is_active ? t("am.active") : t("am.inactive")}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => { setEditType(f); setTypeDialog(true); }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <DeleteButton table="fee_types" id={f.id} onDeleted={refreshType} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      <FeePaymentDialog
        open={payDialog}
        onOpenChange={(v) => { setPayDialog(v); if (!v) setPrefillStudentId(null); }}
        payment={editPay}
        prefillStudentId={prefillStudentId}
        students={students}
        feeTypes={feeTypes}
        onSaved={refreshPay}
      />

      <FeeTypeDialog
        open={typeDialog}
        onOpenChange={setTypeDialog}
        feeType={editType}
        classes={classes}
        onSaved={refreshType}
      />
    </div>
  );
}
