import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useApp } from "@/lib/app-settings";
import { PageHeader } from "@/components/admin/AdminShell";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { TransactionDialog } from "@/components/admin/TransactionDialog";
import {
  useTransactions,
  useInvalidateAdmin,
  adminKeys,
  type TransactionRow,
} from "@/lib/admin-data";
import { formatMoney, sumBy } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin/accounts")({
  component: AccountsPage,
});

function AccountsPage() {
  const { t } = useApp();
  const invalidate = useInvalidateAdmin();
  const { data: transactions = [], isLoading } = useTransactions();

  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<TransactionRow | null>(null);
  const [filter, setFilter] = useState("all");

  const income = sumBy(transactions.filter((x) => x.type === "income"), (x) => x.amount);
  const expense = sumBy(transactions.filter((x) => x.type === "expense"), (x) => x.amount);
  const balance = income - expense;

  const filtered = useMemo(
    () => (filter === "all" ? transactions : transactions.filter((x) => x.type === filter)),
    [transactions, filter],
  );

  const refresh = () => invalidate(adminKeys.transactions);

  return (
    <div>
      <PageHeader
        title={t("fin.accounts")}
        description={t("fin.accountsDesc")}
        action={
          <Button onClick={() => { setEditing(null); setDialog(true); }}>
            <Plus className="h-4 w-4" /> {t("fin.addTransaction")}
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-sm font-semibold text-muted-foreground">{t("fin.totalIncome")}</p>
          <p className="mt-1 text-2xl font-extrabold text-success">{formatMoney(income)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-sm font-semibold text-muted-foreground">{t("fin.totalExpense")}</p>
          <p className="mt-1 text-2xl font-extrabold text-destructive">{formatMoney(expense)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-sm font-semibold text-muted-foreground">{t("fin.balance")}</p>
          <p className={`mt-1 text-2xl font-extrabold ${balance >= 0 ? "text-primary" : "text-destructive"}`}>{formatMoney(balance)}</p>
        </div>
      </div>

      <div className="mb-4 flex justify-end">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("am.total")}</SelectItem>
            <SelectItem value="income">{t("fin.income")}</SelectItem>
            <SelectItem value="expense">{t("fin.expense")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("fin.date")}</TableHead>
              <TableHead>{t("fin.title")}</TableHead>
              <TableHead>{t("fin.category")}</TableHead>
              <TableHead>{t("fin.type")}</TableHead>
              <TableHead>{t("fin.amount")}</TableHead>
              <TableHead>{t("fin.method")}</TableHead>
              <TableHead className="text-right">{t("am.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">{t("common.loading")}</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">{t("am.noData")}</TableCell></TableRow>
            ) : (
              filtered.map((x) => (
                <TableRow key={x.id}>
                  <TableCell>{x.date}</TableCell>
                  <TableCell className="font-semibold text-foreground">{x.title}</TableCell>
                  <TableCell>{x.category || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={x.type === "income" ? "default" : "destructive"} className="gap-1">
                      {x.type === "income" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                      {t(x.type === "income" ? "fin.income" : "fin.expense")}
                    </Badge>
                  </TableCell>
                  <TableCell className={`font-semibold ${x.type === "income" ? "text-success" : "text-destructive"}`}>
                    {formatMoney(x.amount)}
                  </TableCell>
                  <TableCell className="capitalize">{x.method}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(x); setDialog(true); }}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <DeleteButton table="transactions" id={x.id} onDeleted={refresh} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <TransactionDialog open={dialog} onOpenChange={setDialog} transaction={editing} onSaved={refresh} />
    </div>
  );
}
