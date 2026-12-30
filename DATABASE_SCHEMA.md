# Forsa Platform — Database Schema

## Tables

### profiles
Primary user table, linked 1:1 with `auth.users`.

| Column | Type | Notes |
|--------|------|-------|
| id | uuid (PK, FK → auth.users) | |
| email | text | NOT NULL |
| full_name | text | NOT NULL |
| full_name_ar | text | Arabic name |
| role | user_role enum | candidate / employer / admin |
| phone | text | |
| avatar_url | text | Path in `avatars` bucket |
| created_at | timestamptz | Auto |
| updated_at | timestamptz | Trigger |

### companies
One per employer. Linked by `owner_id`.

| Column | Type | Notes |
|--------|------|-------|
| id | uuid (PK) | Auto-generated |
| owner_id | uuid (FK → profiles) | CASCADE delete |
| name | text | NOT NULL |
| name_ar | text | |
| description | text | |
| industry | text | |
| size | text | e.g. "1-10", "51-200" |
| website | text | |
| logo_url | text | Path in `company-logos` bucket |
| verified | boolean | Default false |
| created_at / updated_at | timestamptz | |

### jobs

| Column | Type | Notes |
|--------|------|-------|
| id | uuid (PK) | |
| company_id | uuid (FK → companies) | CASCADE |
| title / title_ar | text | |
| description | text | NOT NULL |
| requirements | text[] | |
| skills | text[] | |
| location | text | |
| salary_min / salary_max | integer | OMR |
| job_type | text | full-time, part-time, etc. |
| experience_level | text | |
| status | job_status enum | draft / active / paused / closed |
| ai_questions_config | jsonb | Interview configuration |
| closes_at | timestamptz | |

### candidate_profiles
Extended profile for candidates. 1:1 with profiles.

| Column | Type | Notes |
|--------|------|-------|
| id | uuid (PK) | |
| user_id | uuid (FK → profiles, UNIQUE) | |
| headline | text | |
| summary | text | |
| skills | text[] | |
| experience_years | integer | |
| education | jsonb | Array of objects |
| work_experience | jsonb | Array of objects |
| cv_url | text | Path in `cvs` bucket |
| cv_parsed | jsonb | AI-extracted CV data |
| readiness_score | integer | 0-100 |

### applications
Links candidates to jobs. Unique constraint on (job_id, candidate_id).

| Column | Type | Notes |
|--------|------|-------|
| id | uuid (PK) | |
| job_id | uuid (FK → jobs) | |
| candidate_id | uuid (FK → profiles) | |
| status | application_status enum | pending → screening → interviewed → shortlisted → hired/rejected |
| cover_letter | text | |
| ai_screening_score | integer | |
| ai_screening_notes | text | |
| rank | integer | Within job batch |

### interviews

| Column | Type | Notes |
|--------|------|-------|
| id | uuid (PK) | |
| application_id | uuid (FK → applications) | |
| job_id | uuid (FK → jobs) | |
| candidate_id | uuid (FK → profiles) | |
| status | interview_status enum | scheduled → in_progress → completed / cancelled |
| started_at / completed_at | timestamptz | |
| duration_seconds | integer | |
| questions | jsonb | Array of question objects |
| responses | jsonb | Array of response objects |
| ai_evaluation | jsonb | Structured evaluation |
| overall_score | integer | 0-100 |
| strengths / weaknesses | text[] | |
| development_plan | jsonb | Personalized plan |

### notifications

| Column | Type | Notes |
|--------|------|-------|
| id | uuid (PK) | |
| user_id | uuid (FK → profiles) | |
| title / message | text | |
| type | text | info, warning, success, etc. |
| read | boolean | Default false |
| link | text | In-app navigation link |

## Enums

- `user_role`: candidate, employer, admin
- `application_status`: pending, screening, interviewed, shortlisted, rejected, hired
- `interview_status`: scheduled, in_progress, completed, cancelled
- `job_status`: draft, active, paused, closed

## RLS summary

| Table | Select | Insert | Update | Delete |
|-------|--------|--------|--------|--------|
| profiles | Everyone | Own | Own | — |
| companies | Everyone | Owner | Owner | Owner |
| jobs | Active (all) + own company | Own company | Own company | Own company |
| candidate_profiles | Own + employer (applicants) | Own | Own | — |
| applications | Own + employer (own jobs) | Candidate | Employer (own jobs) | — |
| interviews | Own + employer (own jobs) | System | System | — |
| notifications | Own | System | Own | — |

## Storage buckets

| Bucket | Public | Policy |
|--------|--------|--------|
| avatars | Yes | Upload/update: own folder |
| cvs | No | Upload: own folder; read: own folder |
| company-logos | Yes | Upload: any employer |

## Tables still needed (future phases)

- `subscriptions` — user plans, limits, billing cycle
- `payments` — transaction records
- `audit_logs` — admin action tracking
- `company_members` — multi-seat employer teams
- `interview_recordings` — audio file references
