# Smart Edu Manager — Build Plan

A single-institution management system (School / College / Madrasa / Coaching / Kindergarten). Not SaaS. Bangla-default with English switch, dark/light mode, Anek Bangla font, Professional Blue theme (#0b3d91 / #1d6fe0 / #00b4d8 on #f5f8ff), PWA-ready, print-ready. Footer everywhere: "Made by Alpha Tech · sarbd.com · Hotline: 01612418485".

## First-Run Setup Wizard
On first launch (no institution configured), a step-by-step wizard where the owner:
1. Picks **institution type** (School / College / Madrasa / Coaching / Kindergarten / Other) — this adjusts wording, default classes, and demo data.
2. Enters institution name, logo, EIIN, address, contact, WhatsApp, academic year.
3. Creates the first Super Admin account.
After setup, the type/labels drive the whole app (e.g. "Madrasa" shows Islamic-friendly wording).

## Tech & Foundations
- TanStack Start + React + TypeScript, Tailwind, shadcn components.
- **Lovable Cloud** (database, auth, storage, server functions) — I'll enable it.
- Anek Bangla font loaded globally; i18n (bn default, en switch) via a language context; dark/light theme toggle.
- Roles in a separate `user_roles` table (Super Admin, Principal, Teacher, Accountant, Office Staff, Student, Guardian) with RLS + role-based route guards and per-role dashboards/menus.

## Phased Delivery
Because this spec is very large, I'll build in reviewable phases. Each phase is usable on its own.

**Phase 1 — Foundation & Landing Page**
- Design system (Professional Blue tokens, Anek Bangla), i18n + dark/light, responsive shell, footer.
- Premium landing page: hero, admission-open, about, why-choose-us, courses/classes, facilities, teacher showcase, student success, notice board, gallery, academic calendar, result/admission CTA, contact, Google Map, FAQ, floating WhatsApp, Student/Guardian login + Online Admission buttons.
- Online admission form (public) → stored as applications (Pending/Approved/Rejected).
- Backend + auth + first-run setup wizard.

**Phase 2 — Admin Core & People**
- Admin dashboard with colorful analytics cards + charts (students, teachers, staff, attendance, fee collection, dues, upcoming exams, recent admissions/payments, class-wise & gender-wise analytics).
- Student management (admission, auto student ID, photo/doc upload, full profile, guardian info, QR ID card, search/filter, history).
- Teacher & staff management (registration, profiles, designation, subject/class-teacher assignment, salary info, status).
- Class & academic management (classes, sections, groups, subjects, syllabus, routine, academic year, shift, department, assignments).
- Admission approval → converts application into a student profile.

**Phase 3 — Attendance, Fees & Accounting**
- Attendance (student/teacher/staff, daily, class-wise, manual, reports, absent list, QR-ready).
- Fees & payments (admission/tuition/exam/transport/hostel/library/custom fees, waiver/discount, partial/advance, due & late-fee tracking, ledgers, receipts, methods: Cash/bKash/Nagad/Rocket/Bank).
- Accounting (income/expense, salary expense, cashbook, bank, profit/loss, categories, daily closing).

**Phase 4 — Exams, Results, Portals & Communication**
- Exams & results (exam creation, routine, marks entry, grade/GPA setup, merit list, publish, result cards, class/subject reports, pass/fail analytics).
- Student/Guardian portal (login via student ID/mobile, profile, attendance, fees/dues, receipts, routine, results, marksheet download, notices, complaints).
- Teacher panel (mobile-friendly: attendance, marks entry, routine, notices).
- Notices & communication (notice board, targeted notices, notification logs, SMS/WhatsApp template structure — actual SMS/WhatsApp sending requires an API provider you supply; I'll build it "ready" with a settings panel to plug in keys).

**Phase 5 — Print, Reports, Settings & Polish**
- Print layouts (A4 + thermal): student/teacher ID card, admission form, fee receipt, admit card, marksheet, transcript, transfer certificate, testimonial, attendance sheet, due list, class/exam routine.
- Reports & analytics with PDF/CSV export.
- Settings panel (institution info, academic year, class/fee/exam/grade settings, SMS/WhatsApp API keys, landing-page content editor, theme, language).
- Security (RBAC, protected routes, activity logs, login history, data export/import), PWA (installable, offline shell, sticky mobile bottom menu), demo data seeding, empty/loading states, toasts, confirmation modals.

## Notes & External Dependencies
- **SMS / WhatsApp**: I build the templates, logs, triggers, and settings UI. Live sending needs a provider account + API key (e.g. an SMS gateway, WhatsApp Business API) that you'll enter in Settings.
- **Online payments (bKash/Nagad/etc.)**: I build the receipt/ledger structure and record manual payments now; live payment-gateway checkout can be wired later when you have merchant credentials.
- **Google Map**: embedded via your location; **Database backup/restore** exposed as data export/import within Cloud.

## What I'll do right after you confirm
Enable Lovable Cloud, then build **Phase 1** (design system, i18n, theme, backend + auth, first-run setup wizard, and the full landing page with online admission). We review, then continue phase by phase.

Confirm and I'll start with Phase 1 — or tell me to reorder/trim anything first.