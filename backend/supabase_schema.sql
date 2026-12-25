-- QueueLess Supabase Schema & Seed Data
-- Run this entire script in your Supabase Dashboard -> SQL Editor.

create table if not exists public.service_centres (
  id text primary key,
  name text not null,
  category text not null check (category in ('hospital', 'bank', 'ration', 'govt')),
  address text not null,
  distance_km numeric(6,2) not null default 1.0,
  lat numeric(9,6) not null,
  lng numeric(9,6) not null,
  crowd_level text not null default 'Medium',
  avg_service_mins numeric(5,2) not null default 5.0,
  created_at timestamptz not null default now()
);

create table if not exists public.departments (
  id text not null,
  centre_id text not null references public.service_centres(id) on delete cascade,
  name text not null,
  prefix text not null,
  avg_mins numeric(5,2) not null default 5.0,
  primary key (centre_id, id)
);

create table if not exists public.counters (
  id text not null,
  centre_id text not null references public.service_centres(id) on delete cascade,
  name text not null,
  status text not null default 'open' check (status in ('open', 'paused')),
  current_token text not null default '-',
  queue_count integer not null default 0,
  avg_mins numeric(5,2) not null default 5.0,
  primary key (centre_id, id)
);

create table if not exists public.queue_tokens (
  id text primary key,
  token_number text not null,
  centre_id text not null references public.service_centres(id) on delete cascade,
  centre_name text not null,
  department text not null,
  counter_id text not null,
  visitor_name text not null,
  priority text not null default 'standard' check (priority in ('standard', 'elderly', 'pwd', 'emergency')),
  status text not null default 'waiting' check (status in ('waiting', 'serving', 'completed', 'cancelled', 'no-show')),
  no_show_risk numeric(4,2) not null default 0.10,
  booked_at text not null,
  people_ahead integer,
  est_min_wait integer,
  est_max_wait integer,
  confidence integer,
  is_walk_in boolean not null default false,
  user_uid text,
  created_at timestamptz not null default now()
);

create table if not exists public.sms_logs (
  id text primary key,
  time_str text not null,
  recipient text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.queue_history (
  id bigserial primary key,
  centre_id text not null references public.service_centres(id) on delete cascade,
  category text not null,
  priority text not null,
  queue_count integer not null,
  avg_service_mins numeric(5,2) not null,
  open_counters integer not null,
  hour integer not null,
  actual_wait_mins numeric(6,2),
  was_no_show boolean not null default false,
  recorded_at timestamptz not null default now()
);

-- Indexes for fast lookups
create index if not exists idx_queue_tokens_centre_status on public.queue_tokens(centre_id, status);
create index if not exists idx_queue_tokens_number on public.queue_tokens(token_number);
create index if not exists idx_queue_history_centre on public.queue_history(centre_id, recorded_at);

-- Enable RLS on every table in public
alter table public.service_centres enable row level security;
alter table public.departments enable row level security;
alter table public.counters enable row level security;
alter table public.queue_tokens enable row level security;
alter table public.sms_logs enable row level security;
alter table public.queue_history enable row level security;

-- Explicit Data API grants (in case auto-expose is turned off in Data API settings)
grant select on public.service_centres, public.departments, public.counters to anon, authenticated;
grant select, insert, update on public.queue_tokens to authenticated;

drop policy if exists "Public read service_centres" on public.service_centres;
create policy "Public read service_centres" on public.service_centres
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read departments" on public.departments;
create policy "Public read departments" on public.departments
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read counters" on public.counters;
create policy "Public read counters" on public.counters
  for select
  to anon, authenticated
  using (true);

-- Queue tokens: owners read/cancel their own rows; admins/super_admins manage all.
-- Roles come strictly from app_metadata (never user_metadata).
drop policy if exists "Read own or admin tokens" on public.queue_tokens;
create policy "Read own or admin tokens" on public.queue_tokens
  for select
  to authenticated
  using (
    user_uid = (select auth.uid())::text
    or (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
  );

drop policy if exists "Insert own token" on public.queue_tokens;
create policy "Insert own token" on public.queue_tokens
  for insert
  to authenticated
  with check (user_uid = (select auth.uid())::text);

drop policy if exists "Update own or admin token" on public.queue_tokens;
create policy "Update own or admin token" on public.queue_tokens
  for update
  to authenticated
  using (
    user_uid = (select auth.uid())::text
    or (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
  )
  with check (
    user_uid = (select auth.uid())::text
    or (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
  );

-- Seed Service Centres
insert into public.service_centres (id, name, category, address, distance_km, lat, lng, crowd_level, avg_service_mins)
values
  ('hosp-1', 'District Civil Hospital', 'hospital', 'Station Road, Central Zone', 1.2, 18.520400, 73.856700, 'High', 5.0),
  ('bank-1', 'State Public Bank — Main Branch', 'bank', 'MG Road, Commercial Hub', 2.1, 18.528400, 73.847800, 'Medium', 6.0),
  ('ration-1', 'Janata Ration Distribution Kendra', 'ration', 'Shivaji Nagar, Ward 14', 0.8, 18.531400, 73.844600, 'High', 4.0),
  ('govt-1', 'Regional Transport & Citizen Seva', 'govt', 'Sangamwadi Civic Complex', 3.4, 18.536200, 73.861500, 'Low', 7.0)
on conflict (id) do nothing;

-- Seed Departments
insert into public.departments (id, centre_id, name, prefix, avg_mins)
values
  ('opd-gen', 'hosp-1', 'General OPD Checkup', 'OPD', 5.0),
  ('diag-lab', 'hosp-1', 'Diagnostic Blood Lab', 'LAB', 6.0),
  ('pharm', 'hosp-1', 'Pharmacy Dispensary', 'PHM', 3.0),
  ('cash', 'bank-1', 'Cash Deposit & Withdrawal', 'BNK', 4.0),
  ('kyc', 'bank-1', 'KYC & Account Update', 'KYC', 8.0),
  ('loan', 'bank-1', 'Pension & Loan Desk', 'LON', 10.0),
  ('grain', 'ration-1', 'Monthly Grain Distribution', 'RSN', 4.0),
  ('ekyc', 'ration-1', 'Ration Card e-KYC', 'RKY', 6.0),
  ('dl', 'govt-1', 'Driving License Renewal', 'RTO', 7.0),
  ('aadhaar', 'govt-1', 'Document Verification', 'DOC', 6.0)
on conflict (centre_id, id) do nothing;

-- Seed Counters
insert into public.counters (id, centre_id, name, status, current_token, queue_count, avg_mins)
values
  ('C1', 'hosp-1', 'Counter 1 (OPD-A)', 'open', 'OPD-015', 8, 5.0),
  ('C2', 'hosp-1', 'Counter 2 (OPD-B)', 'open', 'OPD-016', 4, 4.5),
  ('C3', 'hosp-1', 'Counter 3 (Priority)', 'open', 'OPD-012', 2, 4.0),
  ('B1', 'bank-1', 'Teller 1 (Cash)', 'open', 'BNK-041', 5, 4.0),
  ('B2', 'bank-1', 'Teller 2 (KYC)', 'open', 'KYC-019', 3, 7.0),
  ('B3', 'bank-1', 'Teller 3 (Senior)', 'paused', 'BNK-038', 1, 5.0),
  ('R1', 'ration-1', 'Window 1 (e-POS)', 'open', 'RSN-082', 9, 4.0),
  ('R2', 'ration-1', 'Window 2 (Priority)', 'open', 'RSN-079', 3, 3.5),
  ('G1', 'govt-1', 'Desk 1 (Biometrics)', 'open', 'RTO-024', 2, 6.5),
  ('G2', 'govt-1', 'Desk 2 (Documents)', 'open', 'DOC-011', 3, 6.0)
on conflict (centre_id, id) do nothing;

-- Seed Initial Tokens
insert into public.queue_tokens (id, token_number, centre_id, centre_name, department, counter_id, visitor_name, priority, status, no_show_risk, booked_at, people_ahead, est_min_wait, est_max_wait, confidence, is_walk_in)
values
  ('t-101', 'OPD-017', 'hosp-1', 'District Civil Hospital', 'General OPD Checkup', 'C2', 'Ramesh Kulkarni', 'elderly', 'waiting', 0.08, '09:12 AM', 2, 8, 12, 91, false),
  ('t-102', 'OPD-018', 'hosp-1', 'District Civil Hospital', 'General OPD Checkup', 'C1', 'Sneha Patil', 'standard', 'waiting', 0.14, '09:15 AM', 4, 17, 24, 89, false),
  ('t-103', 'OPD-019', 'hosp-1', 'District Civil Hospital', 'Diagnostic Blood Lab', 'C1', 'Arjun Verma', 'pwd', 'waiting', 0.05, '09:18 AM', 3, 12, 17, 92, false),
  ('t-104', 'RSN-083', 'ration-1', 'Janata Ration Distribution Kendra', 'Monthly Grain Distribution', 'R1', 'Sunita Devi', 'elderly', 'waiting', 0.04, '09:20 AM', 3, 10, 14, 90, false),
  ('t-105', 'BNK-042', 'bank-1', 'State Public Bank — Main Branch', 'Cash Deposit & Withdrawal', 'B1', 'Vikram Joshi', 'standard', 'waiting', 0.21, '09:24 AM', 4, 15, 21, 88, false)
on conflict (id) do nothing;

-- Seed SMS Log
insert into public.sms_logs (id, time_str, recipient, message)
values
  ('sms-1', '09:12 AM', 'Ramesh Kulkarni', 'QueueLess: Token OPD-017 confirmed at District Civil Hospital (Counter C2). Est. wait: 8-12 mins.')
on conflict (id) do nothing;
