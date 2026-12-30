-- Forsa Platform Database Schema
-- Run this in Supabase SQL Editor

-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Enum types
create type user_role as enum ('candidate', 'employer', 'admin');
create type application_status as enum ('pending', 'screening', 'interview', 'shortlisted', 'offered', 'rejected', 'hired');
create type interview_status as enum ('pending', 'in_progress', 'completed', 'cancelled');
create type job_status as enum ('draft', 'active', 'paused', 'closed');

-- Profiles (linked to auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null,
  full_name_ar text,
  role user_role not null default 'candidate',
  phone text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Companies
create table companies (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  name_ar text,
  description text,
  industry text,
  size text,
  website text,
  logo_url text,
  verified boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Jobs
create table jobs (
  id uuid default uuid_generate_v4() primary key,
  company_id uuid references companies(id) on delete cascade not null,
  title text not null,
  title_ar text,
  description text not null,
  requirements text[] default '{}',
  skills text[] default '{}',
  location text,
  salary_range text,
  salary_min integer,
  salary_max integer,
  job_type text not null default 'full-time',
  experience_level text,
  status job_status default 'draft',
  ai_questions_config jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  closes_at timestamptz
);

-- Candidate profiles (extra data beyond auth profile)
create table candidate_profiles (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null unique,
  headline text,
  summary text,
  skills text[] default '{}',
  experience_years integer,
  education jsonb default '[]',
  work_experience jsonb default '[]',
  cv_url text,
  cv_parsed jsonb,
  readiness_score integer,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Applications
create table applications (
  id uuid default uuid_generate_v4() primary key,
  job_id uuid references jobs(id) on delete cascade not null,
  candidate_id uuid references profiles(id) on delete cascade not null,
  status application_status default 'pending',
  cover_letter text,
  ai_screening_score integer,
  ai_screening_notes text,
  rank integer,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(job_id, candidate_id)
);

-- Interviews
create table interviews (
  id uuid default uuid_generate_v4() primary key,
  application_id uuid references applications(id) on delete cascade not null,
  job_id uuid references jobs(id) on delete cascade not null,
  candidate_id uuid references profiles(id) on delete cascade not null,
  status interview_status default 'pending',
  started_at timestamptz,
  completed_at timestamptz,
  duration_seconds integer,
  questions jsonb default '[]',
  responses jsonb default '[]',
  ai_evaluation jsonb,
  score integer,
  feedback text,
  overall_score integer,
  strengths text[] default '{}',
  weaknesses text[] default '{}',
  development_plan jsonb,
  transcript jsonb,
  category_scores jsonb,
  created_at timestamptz default now()
);

-- Notifications
create table notifications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  message text not null,
  type text not null default 'info',
  read boolean default false,
  link text,
  created_at timestamptz default now()
);

-- Row Level Security
alter table profiles enable row level security;
alter table companies enable row level security;
alter table jobs enable row level security;
alter table candidate_profiles enable row level security;
alter table applications enable row level security;
alter table interviews enable row level security;
alter table notifications enable row level security;

-- Profiles: users can read all profiles, update their own
create policy "Public profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- Companies: employers can manage their own, everyone can view
create policy "Companies are viewable by everyone" on companies for select using (true);
create policy "Employers can insert their company" on companies for insert with check (auth.uid() = owner_id);
create policy "Employers can update their company" on companies for update using (auth.uid() = owner_id);
create policy "Employers can delete their company" on companies for delete using (auth.uid() = owner_id);

-- Jobs: everyone can view active, employers manage their own
create policy "Active jobs are viewable by everyone" on jobs for select using (status = 'active' or company_id in (select id from companies where owner_id = auth.uid()));
create policy "Employers can insert jobs" on jobs for insert with check (company_id in (select id from companies where owner_id = auth.uid()));
create policy "Employers can update their jobs" on jobs for update using (company_id in (select id from companies where owner_id = auth.uid()));
create policy "Employers can delete their jobs" on jobs for delete using (company_id in (select id from companies where owner_id = auth.uid()));

-- Candidate profiles: own data
create policy "Candidates can view own profile" on candidate_profiles for select using (auth.uid() = user_id);
create policy "Employers can view candidate profiles for their jobs" on candidate_profiles for select using (
  user_id in (select candidate_id from applications where job_id in (select id from jobs where company_id in (select id from companies where owner_id = auth.uid())))
);
create policy "Candidates can manage own profile" on candidate_profiles for insert with check (auth.uid() = user_id);
create policy "Candidates can update own profile" on candidate_profiles for update using (auth.uid() = user_id);

-- Applications: candidates see their own, employers see for their jobs
create policy "Candidates can view own applications" on applications for select using (auth.uid() = candidate_id);
create policy "Employers can view applications for their jobs" on applications for select using (
  job_id in (select id from jobs where company_id in (select id from companies where owner_id = auth.uid()))
);
create policy "Candidates can apply" on applications for insert with check (auth.uid() = candidate_id);
create policy "Employers can update application status" on applications for update using (
  job_id in (select id from jobs where company_id in (select id from companies where owner_id = auth.uid()))
);

-- Interviews: same pattern
create policy "Candidates can view own interviews" on interviews for select using (auth.uid() = candidate_id);
create policy "Employers can view interviews for their jobs" on interviews for select using (
  job_id in (select id from jobs where company_id in (select id from companies where owner_id = auth.uid()))
);
create policy "System can insert interviews" on interviews for insert with check (true);
create policy "System can update interviews" on interviews for update using (true);

-- Notifications: own only
create policy "Users see own notifications" on notifications for select using (auth.uid() = user_id);
create policy "System can insert notifications" on notifications for insert with check (true);
create policy "Users can update own notifications" on notifications for update using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'candidate')
  );

  if coalesce((new.raw_user_meta_data->>'role')::text, 'candidate') = 'candidate' then
    insert into public.candidate_profiles (user_id) values (new.id);
  end if;

  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at before update on profiles for each row execute function update_updated_at();
create trigger companies_updated_at before update on companies for each row execute function update_updated_at();
create trigger jobs_updated_at before update on jobs for each row execute function update_updated_at();
create trigger candidate_profiles_updated_at before update on candidate_profiles for each row execute function update_updated_at();
create trigger applications_updated_at before update on applications for each row execute function update_updated_at();

-- Create storage bucket for CVs and avatars
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
insert into storage.buckets (id, name, public) values ('cvs', 'cvs', false);
insert into storage.buckets (id, name, public) values ('company-logos', 'company-logos', true);

-- Storage policies
create policy "Avatar images are publicly accessible" on storage.objects for select using (bucket_id = 'avatars');
create policy "Users can upload their own avatar" on storage.objects for insert with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Users can update their own avatar" on storage.objects for update using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "CVs accessible by owner and employer" on storage.objects for select using (bucket_id = 'cvs' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Users can upload their own CV" on storage.objects for insert with check (bucket_id = 'cvs' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Company logos are publicly accessible" on storage.objects for select using (bucket_id = 'company-logos');
create policy "Employers can upload company logos" on storage.objects for insert with check (bucket_id = 'company-logos');
