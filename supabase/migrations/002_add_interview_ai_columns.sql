-- Add transcript and category_scores columns to interviews
-- Run in Supabase SQL Editor

alter table interviews add column if not exists transcript jsonb;
alter table interviews add column if not exists category_scores jsonb;
