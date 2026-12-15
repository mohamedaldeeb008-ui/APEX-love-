-- Optional Supabase backup table for Between Us (APEX Love)
-- Run this SQL in your Supabase SQL Editor if you want an encrypted cloud backup
-- alongside Gmail delivery via Resend.

create table if not exists public.between_us_submissions (
  id uuid primary key default gen_random_uuid(),
  experience_id text not null,
  submission_id text not null unique,
  answers jsonb not null,
  written_message text not null default '',
  language text not null check (language in ('ar', 'en')),
  submitted_at timestamptz not null default now(),
  consent_given boolean not null default false check (consent_given = true)
);

create index if not exists idx_between_us_submissions_experience
  on public.between_us_submissions (experience_id, submitted_at desc);

-- Strict Row-Level Security: block all anonymous/public reads and writes.
-- Only the backend using SUPABASE_SERVICE_ROLE_KEY may insert after explicit consent.
alter table public.between_us_submissions enable row level security;

revoke all on table public.between_us_submissions from anon, authenticated;
