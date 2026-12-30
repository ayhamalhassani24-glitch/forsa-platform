# Forsa Platform — Implementation Roadmap

## Phase A: Foundation (current — ~40% complete)

### Done
- [x] Next.js 16 + TypeScript + Tailwind CSS scaffold
- [x] Supabase client/server/middleware wiring
- [x] Database schema with RLS policies
- [x] Auth pages (login, register, callback)
- [x] Middleware with role-based routing
- [x] Dashboard shell + responsive sidebar
- [x] Candidate dashboard, profile, CV upload, jobs browser
- [x] Employer dashboard, company profile, job CRUD, candidates view
- [x] Admin dashboard (stats)
- [x] UI components (Button, Input, Card, Textarea, Select, Badge)
- [x] Landing page
- [x] Production build passing (14 routes)
- [x] GitHub repo + pushed

### Remaining
- [ ] Connect Supabase project (credentials)
- [ ] Run SQL schema in Supabase
- [ ] Fix status enum mismatch (open vs active)
- [ ] Middleware optimization (single profile query)
- [ ] Form validation with Zod schemas
- [ ] Error boundaries
- [ ] Loading skeletons

## Phase B: Design & UX

- [ ] Premium redesign (Linear/Stripe/Vercel quality)
- [ ] Arabic RTL + next-intl configuration
- [ ] Language switcher (ar/en)
- [ ] IBM Plex Sans Arabic font loading
- [ ] Refined landing page (pricing, FAQ, trust section)
- [ ] Smooth animations and transitions
- [ ] Empty states, error states for all pages
- [ ] Mobile-first responsive polish
- [ ] Dark mode (optional)

## Phase C: Backend completion

- [ ] Additional tables: subscriptions, payments, audit_logs, company_members
- [ ] Database indexes for performance
- [ ] Email verification flow
- [ ] Password reset flow
- [ ] Server-side validation (Zod on API routes)
- [ ] File upload validation and size limits
- [ ] Rate limiting middleware

## Phase D: AI Intelligence

- [ ] `/api/cv/analyze` — PDF/DOCX parsing + AI analysis
- [ ] `/api/cv/improve` — AI-powered CV improvement (preserving truth)
- [ ] CV editor with live preview
- [ ] CV export (PDF/DOCX)
- [ ] `/api/interview/generate` — Question generation (70/30 split)
- [ ] `/api/interview/evaluate` — Post-interview evaluation
- [ ] `/api/voice/transcribe` — Whisper STT
- [ ] `/api/voice/speak` — TTS for AI interviewer
- [ ] Interview room UI (timer, progress, waveform, controls)
- [ ] Interview state machine (prevent skip/duplicate)
- [ ] Candidate report generation
- [ ] Employer report generation
- [ ] Dynamic candidate ranking within job batch
- [ ] Development plan generation

## Phase E: Complete experiences

- [ ] Candidate interviews page (list, join, review)
- [ ] Candidate notifications page
- [ ] Candidate development plan tracker
- [ ] Employer team invitations (company_members)
- [ ] Employer analytics dashboard
- [ ] Employer notifications page
- [ ] Admin user management (CRUD, role changes)
- [ ] Admin company management (verify, moderate)
- [ ] Admin job moderation
- [ ] Admin analytics (platform-wide)
- [ ] In-app notification system (real-time via Supabase Realtime)

## Phase F: Commercial

- [ ] Pricing page
- [ ] Payment provider integration (OMR support research)
- [ ] Subscription management
- [ ] Usage limits enforcement
- [ ] Transaction history
- [ ] Admin payment/subscription management

## Phase G: Security & Performance

- [ ] Security audit (OWASP top 10)
- [ ] Input sanitization
- [ ] Prompt injection protection for AI features
- [ ] File validation (magic bytes, not just extension)
- [ ] Audit logging for admin actions
- [ ] Performance optimization (lazy loading, code splitting)
- [ ] Database query optimization
- [ ] Image optimization

## Phase H: Testing

- [ ] Unit tests for utility functions
- [ ] Integration tests for API routes
- [ ] E2E tests for critical flows (auth, apply, interview)
- [ ] Mobile/tablet/desktop responsive testing
- [ ] Arabic RTL testing

## Phase I: Deployment

- [ ] Vercel production deployment
- [ ] Environment separation (dev/staging/prod)
- [ ] Domain configuration
- [ ] Production monitoring
- [ ] Backup configuration

## Phase J: CTO Audit

- [ ] Full product quality review
- [ ] Competitive analysis
- [ ] Production readiness report
- [ ] Remaining blockers list

## Critical path

```
Supabase setup → Fix types → Phase B (design) → Phase D (AI) → Phase E (complete) → Phase F (payments) → Deploy
```

The single biggest blocker is **Supabase credentials**. Everything else can proceed in parallel once the database is live.
