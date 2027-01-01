-- ============================================================================
-- Life Git ("Get It Together") — Supabase Free Tier Setup Script
-- Copy and paste this entire file into Supabase Dashboard -> SQL Editor -> Run
-- Safe to re-run (idempotent).
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. EXTENSIBLE LIFE AREAS (Shared across Fold 1 Challenges & Fold 2 My Journal)
create table if not exists public.life_areas (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  subtitle text not null default '',
  icon text not null default '✨',
  color text not null default '#0d9488',
  sort_order int not null default 10,
  created_at timestamptz not null default now()
);

insert into public.life_areas (slug, name, subtitle, icon, color, sort_order)
values
  ('health', 'Health', 'Mental & Physical', '💚', '#10b981', 1),
  ('growth', 'Growth', 'Personal & Career', '🌱', '#6366f1', 2),
  ('social', 'Social', 'Friends & Family', '🤝', '#f43f5e', 3),
  ('chores', 'Chores', 'Home & Life Admin', '🧹', '#f59e0b', 4)
on conflict (slug) do nothing;

-- 2. PROFILES (Linked 1-to-1 with Supabase Auth users; avatar_url ready for Phase 2 photo uploads)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Friend',
  avatar_emoji text not null default '🚀',
  avatar_color text not null default '#0d9488',
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Auto-create profile row on Email/Password sign-up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_emoji, avatar_color)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1)),
    coalesce(nullif(new.raw_user_meta_data ->> 'avatar_emoji', ''), '🚀'),
    coalesce(nullif(new.raw_user_meta_data ->> 'avatar_color', ''), '#0d9488')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. COMMUNAL CHALLENGES (Public discoverable OR Private invite-only)
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  area_id uuid not null references public.life_areas (id) on delete restrict,
  title text not null check (char_length(trim(title)) between 2 and 80),
  description text not null default '',
  visibility text not null default 'PUBLIC' check (visibility in ('PUBLIC', 'PRIVATE')),
  stake_note text not null default '',
  start_date date not null default date_trunc('month', now())::date,
  end_date date not null default (date_trunc('month', now()) + interval '1 month - 1 day')::date,
  invite_code text unique not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_challenges_visibility_created on public.challenges (visibility, created_at desc);
create index if not exists idx_challenges_area on public.challenges (area_id);

-- 4. CHALLENGE SUBSCRIPTIONS
create table if not exists public.challenge_subscriptions (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'MEMBER' check (role in ('CREATOR', 'MEMBER')),
  joined_at timestamptz not null default now(),
  unique (challenge_id, user_id)
);

create index if not exists idx_subs_user on public.challenge_subscriptions (user_id);
create index if not exists idx_subs_challenge on public.challenge_subscriptions (challenge_id);

-- 5. CHECK-INS (One completion row per subscriber per challenge per day; editable for any past/today date)
create table if not exists public.check_ins (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  log_date date not null,
  status text not null default 'COMPLETED' check (status in ('COMPLETED')),
  updated_at timestamptz not null default now(),
  unique (challenge_id, user_id, log_date)
);

create index if not exists idx_checkins_challenge_date on public.check_ins (challenge_id, log_date);
create index if not exists idx_checkins_user_date on public.check_ins (user_id, log_date);

-- 6. INSTAGRAM-STYLE COMMUNAL COMMENTS
create table if not exists public.challenge_comments (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  log_date date,
  body text not null check (char_length(trim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists idx_comments_challenge_created on public.challenge_comments (challenge_id, created_at desc);

-- ============================================================================
-- HELPER FUNCTIONS (SECURITY DEFINER avoids RLS recursion & safely handles Private joins)
-- ============================================================================

create or replace function public.is_challenge_subscriber(p_challenge_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.challenge_subscriptions
    where challenge_id = p_challenge_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.can_view_challenge(p_challenge_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.challenges c
    where c.id = p_challenge_id
      and (
        c.visibility = 'PUBLIC'
        or c.creator_id = auth.uid()
        or public.is_challenge_subscriber(c.id)
      )
  );
$$;

create or replace function public.join_challenge_by_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_challenge_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select id into v_challenge_id
  from public.challenges
  where upper(invite_code) = upper(trim(p_code))
  limit 1;

  if v_challenge_id is null then
    raise exception 'Invite code not found';
  end if;

  insert into public.challenge_subscriptions (challenge_id, user_id, role)
  values (v_challenge_id, auth.uid(), 'MEMBER')
  on conflict (challenge_id, user_id) do nothing;

  return v_challenge_id;
end;
$$;

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.life_areas enable row level security;
alter table public.profiles enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_subscriptions enable row level security;
alter table public.check_ins enable row level security;
alter table public.challenge_comments enable row level security;

-- life_areas: readable by any signed-in user
drop policy if exists "life_areas_select" on public.life_areas;
create policy "life_areas_select" on public.life_areas
  for select to authenticated using (true);

-- profiles: readable by any signed-in user (to render subscriber avatars), editable by owner
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- challenges: public challenges visible to all; private visible only to creator or subscribers
drop policy if exists "challenges_select" on public.challenges;
create policy "challenges_select" on public.challenges
  for select to authenticated
  using (visibility = 'PUBLIC' or creator_id = auth.uid() or public.is_challenge_subscriber(id));

drop policy if exists "challenges_insert" on public.challenges;
create policy "challenges_insert" on public.challenges
  for insert to authenticated
  with check (auth.uid() = creator_id);

drop policy if exists "challenges_update_creator" on public.challenges;
create policy "challenges_update_creator" on public.challenges
  for update to authenticated
  using (auth.uid() = creator_id) with check (auth.uid() = creator_id);

drop policy if exists "challenges_delete_creator" on public.challenges;
create policy "challenges_delete_creator" on public.challenges
  for delete to authenticated
  using (auth.uid() = creator_id);

-- challenge_subscriptions: visible for any viewable challenge; self-subscribe allowed for public or own created challenges
drop policy if exists "subs_select" on public.challenge_subscriptions;
create policy "subs_select" on public.challenge_subscriptions
  for select to authenticated
  using (public.can_view_challenge(challenge_id));

drop policy if exists "subs_insert_public_or_creator" on public.challenge_subscriptions;
create policy "subs_insert_public_or_creator" on public.challenge_subscriptions
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.challenges c
      where c.id = challenge_id
        and (c.visibility = 'PUBLIC' or c.creator_id = auth.uid())
    )
  );

drop policy if exists "subs_delete_own" on public.challenge_subscriptions;
create policy "subs_delete_own" on public.challenge_subscriptions
  for delete to authenticated
  using (auth.uid() = user_id);

-- check_ins: visible to subscribers of that challenge; editable only by owner (for today or past days)
drop policy if exists "checkins_select" on public.check_ins;
create policy "checkins_select" on public.check_ins
  for select to authenticated
  using (public.can_view_challenge(challenge_id));

drop policy if exists "checkins_insert_own" on public.check_ins;
create policy "checkins_insert_own" on public.check_ins
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and public.is_challenge_subscriber(challenge_id)
    and log_date <= (current_date + 1)
  );

drop policy if exists "checkins_update_own" on public.check_ins;
create policy "checkins_update_own" on public.check_ins
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and log_date <= (current_date + 1));

drop policy if exists "checkins_delete_own" on public.check_ins;
create policy "checkins_delete_own" on public.check_ins
  for delete to authenticated
  using (auth.uid() = user_id);

-- challenge_comments: visible & postable by subscribers; deletable by author
drop policy if exists "comments_select" on public.challenge_comments;
create policy "comments_select" on public.challenge_comments
  for select to authenticated
  using (public.can_view_challenge(challenge_id));

drop policy if exists "comments_insert_subscriber" on public.challenge_comments;
create policy "comments_insert_subscriber" on public.challenge_comments
  for insert to authenticated
  with check (auth.uid() = user_id and public.is_challenge_subscriber(challenge_id));

drop policy if exists "comments_delete_own" on public.challenge_comments;
create policy "comments_delete_own" on public.challenge_comments
  for delete to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- REALTIME SUBSCRIPTIONS
-- ============================================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array['challenges', 'challenge_subscriptions', 'check_ins', 'challenge_comments'] loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;
