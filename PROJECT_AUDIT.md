# Forsa Platform — Project Audit

**Date:** 2026-12-30
**Auditor:** Technical lead
**Project version:** 0.1.0

## Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router, Turbopack) | 16.5.3 |
| Language | TypeScript | 5.x |
| UI | Tailwind CSS | 4.3.3 |
| Auth & DB | Supabase (SSR) | 2.121.0 |
| State | Zustand | 5.1.1 |
| Forms | React Hook Form + Zod | 7.94 / 4.6.7 |
| i18n | next-intl | 4.17.5 |
| Icons | Lucide React | 1.97.0 |
| Notifications | Sonner | 2.0.8 |
| Dates | date-fns | 4.4.0 |

## What is working

| Component | Status | Notes |
|-----------|--------|-------|
| Project scaffolding | Working | Next.js 16 builds successfully |
| Folder structure | Working | App Router with role-based route groups |
| Tailwind + brand tokens | Working | Navy, blue, teal, green defined |
| Landing page | Working | Hero, features, how-it-works, CTA, footer |
| Auth pages (login/register) | Working | UI renders, Supabase calls in place |
| Auth callback | Working | OAuth code exchange route |
| Middleware (route protection) | Working | Role-based redirects, public path allowlist |
| Supabase clients | Working | Browser client, server client, service client |
| Dashboard shell + sidebar | Working | Responsive with mobile hamburger, role-aware nav |
| Candidate dashboard | Working | Stats cards, quick actions (server component) |
| Employer dashboard | Working | Company detection, stats, setup CTA |
| Admin dashboard | Working | Platform-wide stats cards |
| Candidate CV upload | Working | Drag-drop, file validation, upload to storage |
| Candidate jobs browser | Working | Search, detail panel, apply flow |
| Candidate profile editor | Working | Name, headline, skills, education, experience |
| Employer company profile | Working | Create/edit with industry, size, location |
| Employer job posting | Working | CRUD: create, edit, pause/open, delete |
| Employer candidates view | Working | Filter by status/job, status updates |
| UI components | Working | Button, Input, Card, Textarea, Select, Badge |
| Database schema (SQL) | Working | 7 tables, RLS policies, triggers, storage buckets |
| TypeScript types | Working | Full Database interface matching schema |
| Production build | Working | 14 routes, all compile |

## What is NOT implemented

| Feature | Phase | Priority |
|---------|-------|----------|
| Supabase project connection | A | P0 — Blocking |
| .env.local with real credentials | A | P0 — Blocking |
| SQL schema execution in Supabase | A | P0 — Blocking |
| AI interview engine | D | P1 |
| AI CV analysis (backend) | D | P1 |
| Voice system (STT/TTS) | D | P1 |
| Interview room UI | D | P1 |
| Interview reports | D | P1 |
| Candidate ranking | D | P1 |
| Development plans | D | P1 |
| Notifications system (backend) | E | P1 |
| Email notifications | E | P1 |
| Arabic RTL layout | B | P1 |
| i18n (ar/en switching) | B | P1 |
| Pricing page | F | P2 |
| Payment integration | F | P2 |
| Subscription management | F | P2 |
| Admin user management | F | P2 |
| Admin company management | F | P2 |
| Admin analytics | F | P2 |
| Employer analytics | E | P2 |
| Candidate interviews page | E | P2 |
| Candidate notifications page | E | P2 |
| Error boundaries | B | P2 |
| Loading skeletons (global) | B | P2 |
| Form validation (Zod schemas) | B | P2 |
| Audit logging | G | P3 |
| Rate limiting | G | P3 |
| Data retention policies | G | P3 |
| Knowledge gap dashboard | Future | P3 |
| Application challenges marketplace | Future | P3 |

## Technical debt

1. **`as any` casts on Supabase mutations** — The Database type doesn't auto-resolve without a live Supabase connection. All insert/update calls use `as any`. Will resolve once Supabase CLI generates types from the live schema.
2. **Middleware queries profile table 3+ times** — Each role check is a separate `.from("profiles").select("role")` call. Should cache the profile in a single query.
3. **No form validation** — React Hook Form and Zod are installed but not used. Forms rely on HTML5 validation only.
4. **No error boundaries** — Unhandled errors crash the page.
5. **next-intl installed but not configured** — No locale providers, no message files.
6. **No API routes** — All data access is client-side Supabase calls. AI features will need server-side API routes.
7. **Jobs page uses `status = 'open'` but schema enum uses `'active'`** — Mismatch between employer jobs page and RLS policy / schema enum.

## Credentials needed (blocking)

| Credential | Purpose | Where to get |
|-----------|---------|-------------|
| NEXT_PUBLIC_SUPABASE_URL | Database + auth | supabase.com/dashboard → Settings → API |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Client-side Supabase | Same |
| SUPABASE_SERVICE_ROLE_KEY | Server-side admin | Same |
| OPENAI_API_KEY | AI interview + CV analysis | platform.openai.com |
