# Forsa Platform — Architecture

## Overview

Forsa is a Next.js 16 monorepo with Supabase as the backend-as-a-service. All data, auth, file storage and RLS policies live in Supabase. AI features use OpenAI via server-side API routes.

```
forsa-platform/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── auth/               # Login, register, callback
│   │   ├── candidate/          # Candidate dashboard + pages
│   │   ├── employer/           # Employer dashboard + pages
│   │   ├── admin/              # Admin dashboard + pages
│   │   ├── api/                # API routes (AI, webhooks) [planned]
│   │   ├── globals.css         # Tailwind theme + brand tokens
│   │   ├── layout.tsx          # Root layout (fonts, toaster)
│   │   └── page.tsx            # Landing page
│   ├── components/
│   │   ├── ui/                 # Reusable: Button, Input, Card, etc.
│   │   └── dashboard/          # Sidebar, DashboardShell
│   ├── lib/
│   │   ├── supabase/           # client.ts, server.ts, middleware.ts
│   │   └── utils.ts            # cn(), formatDate(), getInitials()
│   └── types/
│       └── database.ts         # Full Supabase Database type
├── supabase/
│   └── schema.sql              # Complete DDL with RLS + triggers
├── middleware.ts                # Auth + role guard
├── next.config.ts              # Turbopack, cacheComponents: false
└── .env.local.example          # Required env vars template
```

## Data flow

```
Browser → Next.js Middleware (session refresh, role guard)
       → App Router page/component
       → Supabase client (browser) or server client
       → Supabase Postgres (RLS enforced)
       → Supabase Storage (CVs, avatars, logos)

AI features:
Browser → Next.js API route → OpenAI API → Supabase (store results)
```

## Auth flow

1. User registers → Supabase Auth creates `auth.users` row
2. `handle_new_user()` trigger → creates `profiles` row + `candidate_profiles` if candidate
3. Middleware refreshes session cookies on every request
4. Role-based routing: `/candidate/*`, `/employer/*`, `/admin/*` enforced in middleware
5. RLS policies enforce data access at database level

## Role model

| Role | Access | Routes |
|------|--------|--------|
| candidate | Own profile, CV, applications, interviews, jobs (read) | /candidate/* |
| employer | Own company, jobs, applications for own jobs, candidate profiles for applicants | /employer/* |
| admin | All data | /admin/* |

## AI architecture (planned)

| Feature | Provider | Endpoint |
|---------|----------|----------|
| CV analysis | OpenAI GPT-4o | /api/cv/analyze |
| Interview question generation | OpenAI GPT-4o | /api/interview/generate |
| Interview evaluation | OpenAI GPT-4o | /api/interview/evaluate |
| Speech-to-text | OpenAI Whisper | /api/voice/transcribe |
| Text-to-speech | OpenAI TTS | /api/voice/speak |

All AI calls are server-side only. API keys never reach the browser.

## Key decisions

- **cacheComponents: false** — Required for Supabase SSR which uses `cookies()` at request time
- **`as any` on Supabase mutations** — Temporary until Supabase CLI generates types from live schema
- **No ORM** — Supabase client is the data layer; RLS is the authorization layer
- **Monorepo** — Single Next.js app serves all roles; no separate frontend/backend repos
