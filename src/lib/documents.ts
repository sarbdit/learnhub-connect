/**
 * HTML builders for printable institutional documents: admit cards,
 * transcripts, transfer & testimonial certificates, attendance sheets,
 * class/exam routines and teacher ID cards. Each builder returns a
 * self-contained HTML fragment for use with printHtml().
 * All strings passed in must already be localized.
 */
import { esc } from "./print";

export interface DocCtx {
  instName: string;
  address?: string | null;
  eiin?: string | null;
  logoUrl?: string | null;
  academicYear?: string | null;
  contact?: string | null;
  /** Localized label lookup. */
  t: (key: string) => string;
}

/** Shared CSS for the richer document layouts (certificates, cards, grids). */
export const DOC_CSS = `
  .doc-head { text-align: center; border-bottom: 2px solid #0b3d91; padding-bottom: 10px; margin-bottom: 14px; }
  .doc-head .row { display: flex; align-items: center; justify-content: center; gap: 14px; }
  .doc-head img { width: 60px; height: 60px; object-fit: contain; }
  .doc-head .fallback { width: 60px; height: 60px; border-radius: 10px; background: #0b3d91; color: #fff; display: grid; place-items: center; font-weight: 800; font-size: 26px; }
  .doc-head h1 { margin: 0; font-size: 24px; color: #0b3d91; }
  .doc-head p { margin: 2px 0 0; font-size: 12px; color: #475569; }
  .ribbon { display: inline-block; background: #0b3d91; color: #fff; font-weight: 700; letter-spacing: 1px; padding: 5px 22px; border-radius: 999px; font-size: 13px; text-transform: uppercase; }
  .cert { border: 6px double #0b3d91; border-radius: 14px; padding: 26px 30px; min-height: 60vh; page-break-after: always; }
  .cert .center { text-align: center; }
  .cert .serial { display: flex; justify-content: space-between; font-size: 12px; color: #475569; margin-bottom: 8px; }
  .cert .body { font-size: 15px; line-height: 2.1; margin-top: 18px; text-align: justify; }
  .cert .body .fill { border-bottom: 1px dotted #334155; padding: 0 6px; font-weight: 700; color: #0f172a; }
  .cert .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; font-size: 13px; margin: 16px 0; }
  .cert .grid2 b { color: #0f172a; }

  .card-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .idcard { border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden; page-break-inside: avoid; }
  .idcard .top { background: #0b3d91; color: #fff; padding: 8px 10px; display: flex; align-items: center; gap: 8px; }
  .idcard .top h2 { margin: 0; font-size: 13px; font-weight: 800; }
  .idcard .top span { font-size: 9px; opacity: .85; }
  .idcard .band { background: #dc2626; color: #fff; text-align: center; font-size: 10px; font-weight: 700; padding: 2px; letter-spacing: 1px; }
  .idcard .bottom { display: flex; gap: 10px; padding: 10px; }
  .idcard .photo { width: 64px; height: 78px; border: 1px solid #cbd5e1; border-radius: 6px; object-fit: cover; }
  .idcard .photo-fallback { width: 64px; height: 78px; border: 1px dashed #cbd5e1; border-radius: 6px; display: grid; place-items: center; color: #94a3b8; font-size: 10px; }
  .idcard dl { margin: 0; font-size: 11px; }
  .idcard dl div { display: flex; gap: 4px; padding: 1px 0; }
  .idcard dt { font-weight: 700; color: #334155; }
  .admit { border: 2px solid #0b3d91; border-radius: 12px; padding: 16px; margin-bottom: 16px; page-break-inside: avoid; }
  .admit .who { display: flex; gap: 14px; margin-bottom: 10px; }
  .admit .who .photo { width: 74px; height: 90px; border: 1px solid #cbd5e1; border-radius: 6px; object-fit: cover; }
  .admit .who .photo-fallback { width: 74px; height: 90px; border: 1px dashed #94a3b8; border-radius: 6px; display: grid; place-items: center; color: #94a3b8; font-size: 10px; text-align: center; }
  .empty-cell { height: 26px; }
`;

function header(ctx: DocCtx): string {
  const logo = ctx.logoUrl
    ? `<img src="${esc(ctx.logoUrl)}" alt="" />`
    : `<div class="fallback">${esc((ctx.instName || "S").charAt(0))}</div>`;
  return `
    <div class="doc-head">
      <div class="row">
        ${logo}
        <div>
          <h1>${esc(ctx.instName)}</h1>
          ${ctx.address ? `<p>${esc(ctx.address)}</p>` : ""}
          ${ctx.contact ? `<p>${esc(ctx.contact)}</p>` : ""}
          ${ctx.eiin ? `<p>EIIN: ${esc(ctx.eiin)}</p>` : ""}
        </div>
      </div>
    </div>`;
}

function compactHeader(ctx: DocCtx): string {
  const logo = ctx.logoUrl
    ? `<img class="logo" src="${esc(ctx.logoUrl)}" alt="" />`
    : `<div class="logo-fallback">${esc((ctx.instName || "S").charAt(0))}</div>`;
  return `
    <div class="head">
      ${logo}
      <div>
        <h1>${esc(ctx.instName)}</h1>
        ${ctx.address ? `<p>${esc(ctx.address)}</p>` : ""}
        ${ctx.eiin ? `<p>EIIN: ${esc(ctx.eiin)}</p>` : ""}
      </div>
    </div>`;
}

function footNote(ctx: DocCtx): string {
  return `<div class="foot">${esc(ctx.t("doc.printedOn"))}: ${esc(new Date().toLocaleString())}</div>`;
}

export interface AdmitStudent {
  name: string;
  roll?: string | null;
  code?: string | null;
  className?: string;
  section?: string;
  photoUrl?: string | null;
}

/** Admit card for an exam, listing the class subjects and exam window. */
export function buildAdmitCard(
  ctx: DocCtx,
  s: AdmitStudent,
  examName: string,
  subjects: string[],
  dateRange?: string,
): string {
  const photo = s.photoUrl
    ? `<img class="photo" src="${esc(s.photoUrl)}" alt="" />`
    : `<div class="photo-fallback">${esc(ctx.t("doc.photo"))}</div>`;
  const subjRows = subjects.length
    ? subjects
        .map(
          (sub, i) =>
            `<tr><td class="num">${i + 1}</td><td>${esc(sub)}</td><td></td><td></td></tr>`,
        )
        .join("")
    : `<tr><td colspan="4" style="text-align:center;color:#94a3b8">—</td></tr>`;
  return `
    <div class="admit">
      ${header(ctx)}
      <div class="center" style="text-align:center;margin-bottom:10px"><span class="ribbon">${esc(ctx.t("doc.admitCard"))}</span></div>
      <div class="doc-title" style="margin:0 0 10px">${esc(examName)}</div>
      <div class="who">
        ${photo}
        <div class="meta" style="flex:1">
          <span><b>${esc(ctx.t("fin.student"))}:</b> ${esc(s.name)}</span>
          <span><b>${esc(ctx.t("am.roll"))}:</b> ${esc(s.roll || "—")}</span>
          <span><b>${esc(ctx.t("idc.idLabel"))}:</b> ${esc(s.code || "—")}</span>
          <span><b>${esc(ctx.t("am.class"))}:</b> ${esc([s.className, s.section].filter(Boolean).join(" · ") || "—")}</span>
          ${ctx.academicYear ? `<span><b>${esc(ctx.t("ex.year"))}:</b> ${esc(ctx.academicYear)}</span>` : ""}
          ${dateRange ? `<span><b>${esc(ctx.t("doc.examDate"))}:</b> ${esc(dateRange)}</span>` : ""}
        </div>
      </div>
      <table>
        <thead><tr><th class="num" style="width:36px">#</th><th>${esc(ctx.t("ex.subject"))}</th><th style="width:110px">${esc(ctx.t("doc.date"))}</th><th style="width:90px">${esc(ctx.t("doc.time"))}</th></tr></thead>
        <tbody>${subjRows}</tbody>
      </table>
      <div class="sign">
        <div class="line">${esc(ctx.t("doc.studentSign"))}</div>
        <div class="line">${esc(ctx.t("doc.controllerSign"))}</div>
      </div>
    </div>`;
}

export interface TranscriptRow {
  subject: string;
  full: number | string;
  obtained: number | string;
  grade: string;
  gpa: string;
}

/** Formal academic transcript for a student/exam. */
export function buildTranscript(
  ctx: DocCtx,
  info: { name: string; roll?: string | null; code?: string | null; className?: string; fatherName?: string | null },
  examName: string,
  rows: TranscriptRow[],
  totals: { full: number | string; obtained: number | string; percent: string; gpa: string; letter: string; result: string; rank?: string },
): string {
  const body = rows
    .map(
      (r) =>
        `<tr><td>${esc(r.subject)}</td><td class="num">${esc(r.full)}</td><td class="num">${esc(r.obtained)}</td><td>${esc(r.grade)}</td><td class="num">${esc(r.gpa)}</td></tr>`,
    )
    .join("");
  return `
    <div class="card">
      ${compactHeader(ctx)}
      <div class="center" style="text-align:center;margin-bottom:8px"><span class="ribbon">${esc(ctx.t("doc.transcript"))}</span></div>
      <div class="doc-title" style="margin:0 0 10px">${esc(examName)}</div>
      <div class="meta">
        <span><b>${esc(ctx.t("fin.student"))}:</b> ${esc(info.name)}</span>
        <span><b>${esc(ctx.t("am.roll"))}:</b> ${esc(info.roll || "—")}</span>
        <span><b>${esc(ctx.t("idc.idLabel"))}:</b> ${esc(info.code || "—")}</span>
      </div>
      <div class="meta">
        <span><b>${esc(ctx.t("am.class"))}:</b> ${esc(info.className || "—")}</span>
        ${ctx.academicYear ? `<span><b>${esc(ctx.t("ex.year"))}:</b> ${esc(ctx.academicYear)}</span>` : ""}
      </div>
      <table>
        <thead><tr><th>${esc(ctx.t("ex.subject"))}</th><th class="num">${esc(ctx.t("ex.fullMarks"))}</th><th class="num">${esc(ctx.t("ex.obtained"))}</th><th>${esc(ctx.t("ex.grade"))}</th><th class="num">${esc(ctx.t("ex.gpa"))}</th></tr></thead>
        <tbody>${body}</tbody>
        <tfoot><tr><td>${esc(ctx.t("ex.total"))}</td><td class="num">${esc(totals.full)}</td><td class="num">${esc(totals.obtained)}</td><td>${esc(totals.letter)}</td><td class="num">${esc(totals.gpa)}</td></tr></tfoot>
      </table>
      <div class="totals">
        <div class="row"><span>${esc(ctx.t("ex.percent"))}</span><span>${esc(totals.percent)}%</span></div>
        ${totals.rank ? `<div class="row"><span>${esc(ctx.t("ex.rank"))}</span><span>${esc(totals.rank)}</span></div>` : ""}
        <div class="row grand"><span>${esc(ctx.t("ex.result"))}</span><span>${esc(totals.result)} · ${esc(ctx.t("ex.gpa"))} ${esc(totals.gpa)}</span></div>
      </div>
      <div class="sign">
        <div class="line">${esc(ctx.t("ex.remarks"))}</div>
        <div class="line">${esc(ctx.t("doc.headSign"))}</div>
      </div>
      ${footNote(ctx)}
    </div>`;
}

export interface CertInfo {
  name: string;
  fatherName?: string | null;
  motherName?: string | null;
  className?: string;
  roll?: string | null;
  code?: string | null;
  dob?: string | null;
  admissionDate?: string | null;
  religion?: string | null;
  gender?: string | null;
}

/** Transfer / school-leaving certificate. */
export function buildTransferCertificate(ctx: DocCtx, info: CertInfo, serial: string): string {
  const fill = (v?: string | null) => `<span class="fill">${esc(v || "……………")}</span>`;
  return `
    <div class="cert">
      ${header(ctx)}
      <div class="serial"><span>${esc(ctx.t("doc.serialNo"))}: ${esc(serial)}</span><span>${esc(ctx.t("doc.date"))}: ${esc(new Date().toLocaleDateString())}</span></div>
      <div class="center"><span class="ribbon">${esc(ctx.t("doc.transferCert"))}</span></div>
      <div class="body">
        ${esc(ctx.t("doc.tcLine1a"))} ${fill(info.name)} ${esc(ctx.t("doc.tcLine1b"))} ${fill(info.fatherName)} ${esc(ctx.t("doc.tcLine1c"))} ${fill(info.motherName)} ${esc(ctx.t("doc.tcLine1d"))} ${fill(info.className)} ${esc(ctx.t("doc.tcLine1e"))} ${fill(info.roll)}.
        ${esc(ctx.t("doc.tcLine2"))}
      </div>
      <div class="grid2">
        <div><b>${esc(ctx.t("doc.dob"))}:</b> ${esc(info.dob || "—")}</div>
        <div><b>${esc(ctx.t("doc.admissionDate"))}:</b> ${esc(info.admissionDate || "—")}</div>
        <div><b>${esc(ctx.t("doc.religion"))}:</b> ${esc(info.religion || "—")}</div>
        <div><b>${esc(ctx.t("idc.idLabel"))}:</b> ${esc(info.code || "—")}</div>
      </div>
      <div class="sign">
        <div class="line">${esc(ctx.t("doc.classTeacherSign"))}</div>
        <div class="line">${esc(ctx.t("doc.headSign"))}</div>
      </div>
    </div>`;
}

/** Testimonial / character certificate. */
export function buildTestimonial(ctx: DocCtx, info: CertInfo, serial: string): string {
  const fill = (v?: string | null) => `<span class="fill">${esc(v || "……………")}</span>`;
  const pronoun = info.gender === "female" ? ctx.t("doc.she") : ctx.t("doc.he");
  return `
    <div class="cert">
      ${header(ctx)}
      <div class="serial"><span>${esc(ctx.t("doc.serialNo"))}: ${esc(serial)}</span><span>${esc(ctx.t("doc.date"))}: ${esc(new Date().toLocaleDateString())}</span></div>
      <div class="center"><span class="ribbon">${esc(ctx.t("doc.testimonial"))}</span></div>
      <div class="body">
        ${esc(ctx.t("doc.tmLine1a"))} ${fill(info.name)} ${esc(ctx.t("doc.tmLine1b"))} ${fill(info.fatherName)} ${esc(ctx.t("doc.tmLine1c"))} ${fill(info.className)}.
        ${esc(pronoun)} ${esc(ctx.t("doc.tmLine2"))}
        ${esc(ctx.t("doc.tmLine3"))} ${esc(pronoun)} ${esc(ctx.t("doc.tmLine4"))}
      </div>
      <div class="sign">
        <div class="line">${esc(ctx.t("doc.classTeacherSign"))}</div>
        <div class="line">${esc(ctx.t("doc.headSign"))}</div>
      </div>
    </div>`;
}

/** Blank monthly attendance register for a class/section. */
export function buildAttendanceSheet(
  ctx: DocCtx,
  title: string,
  students: { name: string; roll?: string | null }[],
  days: number,
): string {
  const dayHeads = Array.from({ length: days }, (_, i) => `<th class="num" style="padding:4px 2px">${i + 1}</th>`).join("");
  const dayCells = Array.from({ length: days }, () => `<td></td>`).join("");
  const rows = students.length
    ? students
        .map(
          (s, i) =>
            `<tr><td class="num">${i + 1}</td><td class="num">${esc(s.roll || "")}</td><td>${esc(s.name)}</td>${dayCells}</tr>`,
        )
        .join("")
    : `<tr><td colspan="${days + 3}" style="text-align:center;color:#94a3b8">—</td></tr>`;
  return `
    <div class="card">
      ${compactHeader(ctx)}
      <div class="doc-title" style="margin:0 0 8px">${esc(ctx.t("doc.attendanceSheet"))} — ${esc(title)}</div>
      <table style="font-size:11px">
        <thead><tr><th class="num" style="width:28px">#</th><th class="num" style="width:40px">${esc(ctx.t("am.roll"))}</th><th>${esc(ctx.t("doc.name"))}</th>${dayHeads}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="sign">
        <div class="line">${esc(ctx.t("doc.classTeacherSign"))}</div>
        <div class="line">${esc(ctx.t("doc.headSign"))}</div>
      </div>
    </div>`;
}

/** Blank weekly class routine grid. */
export function buildRoutine(
  ctx: DocCtx,
  title: string,
  days: string[],
  periods: number,
): string {
  const periodHeads = Array.from({ length: periods }, (_, i) => `<th>${esc(ctx.t("doc.period"))} ${i + 1}</th>`).join("");
  const rows = days
    .map(
      (d) =>
        `<tr><td style="font-weight:700">${esc(d)}</td>${Array.from({ length: periods }, () => `<td class="empty-cell"></td>`).join("")}</tr>`,
    )
    .join("");
  return `
    <div class="card">
      ${compactHeader(ctx)}
      <div class="doc-title" style="margin:0 0 8px">${esc(ctx.t("doc.classRoutine"))} — ${esc(title)}</div>
      <table>
        <thead><tr><th style="width:90px">${esc(ctx.t("doc.day"))}</th>${periodHeads}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="sign">
        <div class="line">${esc(ctx.t("doc.classTeacherSign"))}</div>
        <div class="line">${esc(ctx.t("doc.headSign"))}</div>
      </div>
    </div>`;
}

/** Exam routine: subjects with blank date / time / invigilator columns. */
export function buildExamRoutine(ctx: DocCtx, examName: string, subjects: string[]): string {
  const rows = subjects.length
    ? subjects
        .map(
          (s, i) =>
            `<tr><td class="num">${i + 1}</td><td>${esc(s)}</td><td class="empty-cell"></td><td></td><td></td></tr>`,
        )
        .join("")
    : `<tr><td colspan="5" style="text-align:center;color:#94a3b8">—</td></tr>`;
  return `
    <div class="card">
      ${compactHeader(ctx)}
      <div class="center" style="text-align:center;margin-bottom:8px"><span class="ribbon">${esc(ctx.t("doc.examRoutine"))}</span></div>
      <div class="doc-title" style="margin:0 0 10px">${esc(examName)}</div>
      <table>
        <thead><tr><th class="num" style="width:36px">#</th><th>${esc(ctx.t("ex.subject"))}</th><th style="width:120px">${esc(ctx.t("doc.date"))}</th><th style="width:100px">${esc(ctx.t("doc.time"))}</th><th style="width:130px">${esc(ctx.t("doc.invigilator"))}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="sign">
        <div class="line">${esc(ctx.t("doc.controllerSign"))}</div>
        <div class="line">${esc(ctx.t("doc.headSign"))}</div>
      </div>
    </div>`;
}

export interface TeacherCard {
  name: string;
  code?: string | null;
  designation?: string | null;
  department?: string | null;
  phone?: string | null;
  blood?: string | null;
  photoUrl?: string | null;
}

/** Grid of teacher/staff ID cards. */
export function buildTeacherIdCards(ctx: DocCtx, teachers: TeacherCard[], role: string): string {
  const cards = teachers
    .map((tr) => {
      const photo = tr.photoUrl
        ? `<img class="photo" src="${esc(tr.photoUrl)}" alt="" />`
        : `<div class="photo-fallback">${esc(ctx.t("doc.photo"))}</div>`;
      return `
        <div class="idcard">
          <div class="top">
            <div style="flex:1">
              <h2>${esc(ctx.instName)}</h2>
              ${ctx.eiin ? `<span>EIIN: ${esc(ctx.eiin)}</span>` : ""}
            </div>
          </div>
          <div class="band">${esc(role)}</div>
          <div class="bottom">
            ${photo}
            <dl>
              <div><dt>${esc(ctx.t("doc.name"))}:</dt><dd>${esc(tr.name)}</dd></div>
              ${tr.designation ? `<div><dt>${esc(ctx.t("am.designation"))}:</dt><dd>${esc(tr.designation)}</dd></div>` : ""}
              ${tr.code ? `<div><dt>${esc(ctx.t("idc.idLabel"))}:</dt><dd>${esc(tr.code)}</dd></div>` : ""}
              ${tr.department ? `<div><dt>${esc(ctx.t("am.department"))}:</dt><dd>${esc(tr.department)}</dd></div>` : ""}
              ${tr.phone ? `<div><dt>${esc(ctx.t("am.phone"))}:</dt><dd>${esc(tr.phone)}</dd></div>` : ""}
              ${tr.blood ? `<div><dt>${esc(ctx.t("idc.blood"))}:</dt><dd>${esc(tr.blood)}</dd></div>` : ""}
            </dl>
          </div>
        </div>`;
    })
    .join("");
  return `<div class="card-grid">${cards}</div>`;
}
