/** Format a number as Bangladeshi Taka. */
export function formatMoney(amount: number | string | null | undefined): string {
  const n = typeof amount === "string" ? parseFloat(amount) : amount ?? 0;
  const safe = Number.isFinite(n as number) ? (n as number) : 0;
  return `৳${safe.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

/** Sum a numeric field over a list of rows. */
export function sumBy<T>(rows: T[], pick: (row: T) => number | string | null | undefined): number {
  return rows.reduce((acc, row) => {
    const v = pick(row);
    const n = typeof v === "string" ? parseFloat(v) : v ?? 0;
    return acc + (Number.isFinite(n as number) ? (n as number) : 0);
  }, 0);
}
