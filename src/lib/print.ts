/**
 * Client-side printing helper. Renders self-contained HTML into a hidden
 * iframe and triggers the browser print dialog. Works without popups and
 * keeps the app layout untouched. Pass already-localized strings.
 */

/** Escape a value for safe interpolation into printed HTML. */
export function esc(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const PRINT_CSS = `
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    color: #0f172a;
    font-family: 'Anek Bangla', 'Noto Sans Bengali', 'Segoe UI', system-ui, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body { padding: 16px; }
  .doc { max-width: 760px; margin: 0 auto; }
  .card {
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    padding: 20px 22px;
    margin-bottom: 18px;
    page-break-inside: avoid;
  }
  .head { display: flex; align-items: center; gap: 14px; border-bottom: 2px solid #0b3d91; padding-bottom: 12px; margin-bottom: 14px; }
  .head .logo { width: 52px; height: 52px; border-radius: 10px; object-fit: cover; }
  .head .logo-fallback { width: 52px; height: 52px; border-radius: 10px; background: #0b3d91; color: #fff; display: grid; place-items: center; font-weight: 800; font-size: 22px; }
  .head h1 { margin: 0; font-size: 20px; color: #0b3d91; }
  .head p { margin: 2px 0 0; font-size: 12px; color: #475569; }
  .doc-title { text-align: center; font-size: 15px; font-weight: 700; letter-spacing: .5px; margin: 6px 0 14px; text-transform: uppercase; color: #0b3d91; }
  .meta { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px 24px; font-size: 13px; margin-bottom: 12px; }
  .meta b { color: #0f172a; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
  th { background: #eef2ff; color: #0b3d91; font-weight: 700; }
  td.num, th.num { text-align: right; }
  tfoot td { font-weight: 700; background: #f8fafc; }
  .totals { margin-top: 12px; font-size: 14px; }
  .totals .row { display: flex; justify-content: space-between; padding: 3px 0; }
  .totals .grand { border-top: 2px solid #0b3d91; margin-top: 6px; padding-top: 8px; font-weight: 800; font-size: 16px; color: #0b3d91; }
  .sign { display: flex; justify-content: space-between; margin-top: 40px; font-size: 12px; }
  .sign .line { border-top: 1px solid #64748b; padding-top: 4px; width: 180px; text-align: center; }
  .foot { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 10px; }
  @media print { @page { margin: 12mm; } .card { break-inside: avoid; } }
`;

export interface PrintOptions {
  /** Extra CSS appended after the base stylesheet (document-specific styles). */
  extraCss?: string;
  /** Page format. "thermal" targets 80mm roll printers. */
  page?: "a4" | "thermal";
}

const THERMAL_CSS = `
  @page { size: 80mm auto; margin: 4mm; }
  body { padding: 6px; }
  .doc { max-width: 72mm; }
  .card { border: none; border-radius: 0; padding: 0; margin: 0; }
  .head { gap: 8px; border-bottom: 1px dashed #000; padding-bottom: 8px; margin-bottom: 8px; flex-direction: column; text-align: center; align-items: center; }
  .head .logo, .head .logo-fallback { width: 40px; height: 40px; }
  .head h1 { font-size: 15px; color: #000; }
  .head p { font-size: 10px; }
  .doc-title { font-size: 12px; margin: 4px 0 8px; color: #000; }
  .meta { flex-direction: column; gap: 2px; font-size: 11px; margin-bottom: 6px; }
  table { font-size: 11px; }
  th, td { border: none; border-bottom: 1px dashed #94a3b8; padding: 3px 2px; }
  th { background: none; color: #000; border-bottom: 1px solid #000; }
  .totals { font-size: 11px; }
  .totals .grand { font-size: 13px; color: #000; }
  .sign { margin-top: 20px; font-size: 10px; }
  .sign .line { width: 90px; }
  .foot { font-size: 9px; }
`;

/** Render HTML into a hidden iframe and open the print dialog. */
export function printHtml(title: string, bodyHtml: string, opts: PrintOptions = {}) {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  const doc = win?.document;
  if (!win || !doc) {
    iframe.remove();
    return;
  }

  const pageCss = opts.page === "thermal" ? THERMAL_CSS : "";
  const extra = `${pageCss}${opts.extraCss ?? ""}`;

  doc.open();
  doc.write(
    `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${PRINT_CSS}${extra}</style></head><body><div class="doc">${bodyHtml}</div></body></html>`,
  );
  doc.close();

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    setTimeout(() => iframe.remove(), 500);
  };
  win.onafterprint = cleanup;

  setTimeout(() => {
    win.focus();
    win.print();
    // Fallback cleanup in case onafterprint never fires.
    setTimeout(cleanup, 60000);
  }, 350);
}
