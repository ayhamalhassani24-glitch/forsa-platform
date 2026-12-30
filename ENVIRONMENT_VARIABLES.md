# Forsa Platform — Environment Variables

## Required

| Variable | Where | Description | How to get |
|----------|-------|-------------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | .env.local | Supabase project URL | Supabase Dashboard → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | .env.local | Public anonymous key (safe for browser) | Same page → `anon` `public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | .env.local | Server-only admin key (NEVER expose to browser) | Same page → `service_role` key |
| `OPENAI_API_KEY` | .env.local | AI features (CV analysis, interview engine) | platform.openai.com → API Keys |
| `NEXT_PUBLIC_APP_URL` | .env.local | App base URL | `http://localhost:3000` (dev), production URL (prod) |

## Security rules

1. **Never commit `.env.local`** — it is in `.gitignore`
2. **`SUPABASE_SERVICE_ROLE_KEY` is server-only** — never import it in client components or expose via `NEXT_PUBLIC_` prefix
3. **`OPENAI_API_KEY` is server-only** — only used in `/api/*` routes
4. **`NEXT_PUBLIC_` prefix** means the variable is bundled into client-side JavaScript and visible to users

## Setup steps

1. Copy `.env.local.example` to `.env.local`
2. Create a Supabase project at https://supabase.com/dashboard
3. Copy the three Supabase values from Settings → API
4. Run `supabase/schema.sql` in the SQL Editor
5. Get an OpenAI API key from https://platform.openai.com
6. Set `NEXT_PUBLIC_APP_URL` to your deployment URL

## Deployment (Vercel)

Add all variables in Vercel → Project Settings → Environment Variables.
Use separate values for Preview and Production environments.

## Future variables (not yet needed)

| Variable | Purpose |
|----------|---------|
| `STRIPE_SECRET_KEY` | Payment processing (or Thawani for OMR) |
| `STRIPE_WEBHOOK_SECRET` | Payment webhook verification |
| `RESEND_API_KEY` | Email notifications |
| `NEXT_PUBLIC_SENTRY_DSN` | Error monitoring |
