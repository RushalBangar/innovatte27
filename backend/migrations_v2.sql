-- QueueLess v2 Non-Destructive Migration (safe to run on existing Supabase DB)
-- Paste into Supabase Dashboard -> SQL Editor -> Run.

alter table public.service_centres
  add column if not exists active boolean not null default true,
  add column if not exists walk_in_quota_pct integer not null default 70,
  add column if not exists crowd_emergency boolean not null default false;

alter table public.queue_tokens
  add column if not exists checked_in boolean not null default false,
  add column if not exists priority_status text not null default 'none',
  add column if not exists check_in_before_ahead integer not null default 10,
  add column if not exists missed_count integer not null default 0,
  add column if not exists served_at bigint,
  add column if not exists rating integer;

-- Update status & priority check constraints safely
alter table public.queue_tokens drop constraint if exists queue_tokens_status_check;
alter table public.queue_tokens add constraint queue_tokens_status_check
  check (status in ('waiting', 'serving', 'completed', 'cancelled', 'no-show', 'missed'));

alter table public.queue_tokens drop constraint if exists queue_tokens_priority_check;
alter table public.queue_tokens add constraint queue_tokens_priority_check
  check (priority in ('standard', 'elderly', 'pwd'));

-- Ensure walk-in tokens are marked checked_in
update public.queue_tokens set checked_in = true where is_walk_in = true and checked_in = false;

-- Doctor / Service availability flag managed by Centre Admin
ALTER TABLE public.departments
  ADD COLUMN IF NOT EXISTS available boolean NOT NULL DEFAULT true;
