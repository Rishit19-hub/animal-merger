-- StudyPet database schema
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).
-- It is idempotent-ish: safe to re-run during early development.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- Per-user profile holding the Apple balance.
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  apples       integer not null default 0 check (apples >= 0),
  created_at   timestamptz not null default now()
);

-- Study tasks (pending / active / completed / abandoned).
create table if not exists public.tasks (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  name            text not null,
  planned_minutes integer not null check (planned_minutes > 0),
  actual_minutes  integer,
  status          text not null default 'pending'
                    check (status in ('pending','active','completed','abandoned')),
  apples_earned   integer not null default 0 check (apples_earned >= 0),
  started_at      timestamptz,
  completed_at    timestamptz,
  created_at      timestamptz not null default now()
);

create index if not exists tasks_user_id_idx on public.tasks (user_id);
create index if not exists tasks_completed_at_idx on public.tasks (completed_at desc);

-- Virtual pet state. Cosmetic-item columns are intentionally omitted for the
-- MVP; the future Item Shop will add an `inventory` / `equipped_items` table.
create table if not exists public.pet (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  name        text not null default 'Cat',
  last_fed_at timestamptz,
  mood        text not null default 'content'
);

-- ---------------------------------------------------------------------------
-- Row Level Security: every user can only see and mutate their own rows.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.tasks    enable row level security;
alter table public.pet      enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "tasks_select_own" on public.tasks;
drop policy if exists "tasks_insert_own" on public.tasks;
drop policy if exists "tasks_update_own" on public.tasks;
drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_select_own" on public.tasks
  for select using (auth.uid() = user_id);
create policy "tasks_insert_own" on public.tasks
  for insert with check (auth.uid() = user_id);
create policy "tasks_update_own" on public.tasks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_delete_own" on public.tasks
  for delete using (auth.uid() = user_id);

drop policy if exists "pet_select_own" on public.pet;
drop policy if exists "pet_update_own" on public.pet;
create policy "pet_select_own" on public.pet
  for select using (auth.uid() = user_id);
create policy "pet_update_own" on public.pet
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Authoritative server-side reward grant.
-- Marks a task completed and atomically credits Apples. SECURITY DEFINER so
-- the apple math cannot be bypassed by a tampered client. The reward formula
-- (floor(minutes / 30) * 10) is mirrored in src/lib/rewards.ts.
-- ---------------------------------------------------------------------------

create or replace function public.complete_task(
  p_task_id uuid,
  p_actual_minutes integer
)
returns public.tasks
language plpgsql
security definer
set search_path = public
as $$
declare
  v_task    public.tasks;
  v_minutes integer;
  v_reward  integer;
begin
  -- Lock the row; only the owner, and only if not already finished.
  select * into v_task
  from public.tasks
  where id = p_task_id and user_id = auth.uid()
  for update;

  if not found then
    raise exception 'Task not found';
  end if;

  if v_task.status = 'completed' then
    return v_task; -- already rewarded; idempotent no-op
  end if;

  v_minutes := greatest(coalesce(p_actual_minutes, v_task.planned_minutes), 0);
  v_reward  := floor(v_minutes / 30) * 10;

  update public.tasks
  set status = 'completed',
      actual_minutes = v_minutes,
      apples_earned = v_reward,
      completed_at = now()
  where id = p_task_id
  returning * into v_task;

  update public.profiles
  set apples = apples + v_reward
  where id = auth.uid();

  return v_task;
end;
$$;

-- Spend Apples on a pet interaction. Guards against going negative.
create or replace function public.spend_apples(p_cost integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance integer;
begin
  update public.profiles
  set apples = apples - p_cost
  where id = auth.uid() and apples >= p_cost
  returning apples into v_balance;

  if not found then
    raise exception 'Not enough apples';
  end if;

  update public.pet
  set last_fed_at = now(), mood = 'happy'
  where user_id = auth.uid();

  return v_balance;
end;
$$;

-- ---------------------------------------------------------------------------
-- Seed profile + pet rows automatically when a new auth user is created.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;

  insert into public.pet (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
