-- =============================================================================
-- HaxScripts Production Supabase Schema (PostgreSQL + RLS + Atomic RPCs)
-- Paste into Supabase -> SQL Editor -> Run
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  slug text unique not null,
  display_name text not null,
  role text not null default 'pending' check (
    role in ('admin', 'trusted_creator', 'standard_creator', 'pending', 'suspended')
  ),
  bio text not null default '',
  banner_url text,
  avatar_url text,
  avatar_frame text not null default 'cyber-blue' check (
    avatar_frame in ('cyber-blue', 'partner-gold', 'emerald')
  ),
  specialties text[] not null default '{}',
  youtube_url text not null default '',
  discord_url text not null default '',
  twitter_url text not null default '',
  locker_script_url text,
  payout_method text,
  payout_address text,
  available_balance numeric(10, 2) not null default 0 check (available_balance >= 0),
  total_paid numeric(10, 2) not null default 0 check (total_paid >= 0),
  followers_count int not null default 0 check (followers_count >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.scripts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  game_name text not null,
  game_slug text not null,
  roblox_url text,
  creator_id uuid references public.profiles(id) on delete set null,
  thumbnail_url text,
  key_required boolean not null default false,
  status_badge text check (
    status_badge in ('NEW', 'TRENDING', 'TOP', 'UPDATED') or status_badge is null
  ),
  working_status text not null default 'active' check (
    working_status in ('active', 'patched', 'pending_review')
  ),
  tested_executors text[] not null default '{}',
  unlock_flow text not null default 'sub2unlock-monetization' check (
    unlock_flow in ('sub2unlock-monetization', 'sub2unlock', 'monetization', 'direct')
  ),
  monetization_enabled boolean not null default true,
  sub2unlock_tasks jsonb not null default '[]'::jsonb,
  description text not null default '',
  features text[] not null default '{}',
  tags text[] not null default '{}',
  lua_code text not null,
  installs_count int not null default 0 check (installs_count >= 0),
  get_script_clicks int not null default 0 check (get_script_clicks >= 0),
  likes_count int not null default 0 check (likes_count >= 0),
  dislikes_count int not null default 0 check (dislikes_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_scripts_creator_id on public.scripts(creator_id);
create index if not exists idx_scripts_game_slug on public.scripts(game_slug);
create index if not exists idx_scripts_working_status on public.scripts(working_status);
create index if not exists idx_scripts_created_at on public.scripts(created_at desc);

create table if not exists public.script_daily_stats (
  id uuid primary key default gen_random_uuid(),
  script_id uuid not null references public.scripts(id) on delete cascade,
  stat_date date not null default current_date,
  installs int not null default 0 check (installs >= 0),
  get_script_clicks int not null default 0 check (get_script_clicks >= 0),
  constraint uq_script_daily_stats unique (script_id, stat_date)
);

create index if not exists idx_script_daily_stats_date on public.script_daily_stats(stat_date desc);

create table if not exists public.creator_analytics_logs (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  views int not null default 0 check (views >= 0),
  clicks int not null default 0 check (clicks >= 0),
  payout_amount numeric(10, 2) not null default 0 check (payout_amount >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_creator_analytics_logs_creator_date
  on public.creator_analytics_logs(creator_id, log_date desc);

create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(10, 2) not null check (amount > 0),
  payout_method text not null,
  payout_address text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists idx_withdrawals_creator_status
  on public.withdrawals(creator_id, status, created_at desc);

create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  tutorial_youtube_embed_url text not null default 'https://www.youtube.com/embed/M7lc1UVf-VE?rel=0',
  default_locker_script_url text not null default 'https://task.haxscripts.com/cp/js/1qzx4',
  default_discord_url text not null default 'https://discord.com/invite/DKRzMkHTkq',
  default_youtube_url text not null default 'https://www.youtube.com/@HaxScripts',
  premium_discord_url text not null default 'https://discord.com/invite/DKRzMkHTkq',
  site_discord_url text not null default 'https://discord.com/invite/DKRzMkHTkq',
  site_youtube_url text not null default 'https://www.youtube.com/@HaxScripts',
  site_x_url text not null default 'https://x.com/haxscripts'
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- 2. Helper Functions & Public Safe View
-- -----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

create or replace view public.public_creators as
select
  id,
  slug,
  display_name,
  role,
  bio,
  banner_url,
  avatar_url,
  avatar_frame,
  specialties,
  youtube_url,
  discord_url,
  twitter_url,
  locker_script_url,
  followers_count,
  created_at
from public.profiles
where role in ('admin', 'trusted_creator', 'standard_creator');

grant select on public.public_creators to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 3. Auth & Table Security Triggers
-- -----------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_display_name text;
  v_base_slug text;
  v_slug text;
  v_suffix int := 2;
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_specialties text[];
begin
  v_display_name := coalesce(
    nullif(trim(v_meta->>'display_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Creator'
  );

  v_base_slug := lower(
    regexp_replace(
      coalesce(nullif(trim(v_meta->>'slug'), ''), v_display_name),
      '[^a-zA-Z0-9]+',
      '-',
      'g'
    )
  );
  v_base_slug := trim(both '-' from v_base_slug);
  if v_base_slug = '' then
    v_base_slug := 'creator-' || substr(new.id::text, 1, 8);
  end if;

  v_slug := v_base_slug;
  while exists (select 1 from public.profiles where slug = v_slug) loop
    v_slug := v_base_slug || '-' || v_suffix;
    v_suffix := v_suffix + 1;
  end loop;

  if coalesce(nullif(trim(v_meta->>'specialty'), ''), '') <> '' then
    v_specialties := array_remove(
      string_to_array(regexp_replace(v_meta->>'specialty', '\s*,\s*', ',', 'g'), ','),
      ''
    );
  else
    v_specialties := array['Roblox Luau Scripts'];
  end if;

  insert into public.profiles (
    id,
    email,
    slug,
    display_name,
    role,
    bio,
    specialties,
    youtube_url
  )
  values (
    new.id,
    new.email,
    v_slug,
    v_display_name,
    'pending',
    coalesce(nullif(trim(v_meta->>'bio'), ''), ''),
    v_specialties,
    coalesce(nullif(trim(v_meta->>'sample_url'), ''), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.enforce_profile_update_security()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('app.rpc_bypass', true) = 'on' or public.is_admin() then
    return new;
  end if;

  if new.role is distinct from old.role
    or new.available_balance is distinct from old.available_balance
    or new.total_paid is distinct from old.total_paid
    or new.locker_script_url is distinct from old.locker_script_url
    or new.followers_count is distinct from old.followers_count
  then
    raise exception 'Only admins or authorized RPCs may modify protected profile fields.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_profiles_security on public.profiles;
create trigger trg_profiles_security
  before update on public.profiles
  for each row execute function public.enforce_profile_update_security();

create or replace function public.enforce_script_write_rules()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  if current_setting('app.rpc_bypass', true) = 'on' then
    new.updated_at := now();
    return new;
  end if;

  if public.is_admin() then
    new.updated_at := now();
    return new;
  end if;

  select p.role into v_role
  from public.profiles p
  where p.id = auth.uid();

  if v_role is null or v_role in ('pending', 'suspended') then
    raise exception 'Your account is not approved to publish or edit scripts.';
  end if;

  if tg_op = 'INSERT' then
    new.creator_id := auth.uid();
    new.installs_count := 0;
    new.get_script_clicks := 0;
    new.likes_count := 1;
    new.dislikes_count := 0;

    if v_role = 'trusted_creator' then
      new.working_status := 'active';
    else
      new.working_status := 'pending_review';
      new.status_badge := null;
    end if;
    new.created_at := coalesce(new.created_at, now());
    new.updated_at := now();
    return new;
  end if;

  if tg_op = 'UPDATE' then
    new.creator_id := old.creator_id;
    new.installs_count := old.installs_count;
    new.get_script_clicks := old.get_script_clicks;
    new.likes_count := old.likes_count;
    new.dislikes_count := old.dislikes_count;

    if v_role = 'standard_creator' then
      new.status_badge := old.status_badge;
      if old.working_status = 'pending_review' then
        new.working_status := 'pending_review';
      end if;
    end if;

    new.updated_at := now();
    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_scripts_write_rules on public.scripts;
create trigger trg_scripts_write_rules
  before insert or update on public.scripts
  for each row execute function public.enforce_script_write_rules();

-- -----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.scripts enable row level security;
alter table public.script_daily_stats enable row level security;
alter table public.creator_analytics_logs enable row level security;
alter table public.withdrawals enable row level security;
alter table public.site_settings enable row level security;

-- Profiles: private read/update for owner, full access for admin
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists profiles_update_own_or_admin on public.profiles;
create policy profiles_update_own_or_admin
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- Scripts: public read active/patched, creators read own, admin full access
drop policy if exists scripts_select_public_or_owner on public.scripts;
create policy scripts_select_public_or_owner
  on public.scripts for select
  using (
    working_status in ('active', 'patched')
    or creator_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists scripts_insert_creator_or_admin on public.scripts;
create policy scripts_insert_creator_or_admin
  on public.scripts for insert
  with check (
    public.is_admin()
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role in ('trusted_creator', 'standard_creator')
    )
  );

drop policy if exists scripts_update_owner_or_admin on public.scripts;
create policy scripts_update_owner_or_admin
  on public.scripts for update
  using (creator_id = auth.uid() or public.is_admin())
  with check (creator_id = auth.uid() or public.is_admin());

drop policy if exists scripts_delete_owner_or_admin on public.scripts;
create policy scripts_delete_owner_or_admin
  on public.scripts for delete
  using (creator_id = auth.uid() or public.is_admin());

-- Script Daily Stats: public read for 7d/30d charts & trending sort; RPC writes only
drop policy if exists script_daily_stats_select_public on public.script_daily_stats;
create policy script_daily_stats_select_public
  on public.script_daily_stats for select
  using (true);

-- Creator Analytics Logs: creator reads own, admin full access
drop policy if exists creator_analytics_logs_select on public.creator_analytics_logs;
create policy creator_analytics_logs_select
  on public.creator_analytics_logs for select
  using (creator_id = auth.uid() or public.is_admin());

drop policy if exists creator_analytics_logs_admin_write on public.creator_analytics_logs;
create policy creator_analytics_logs_admin_write
  on public.creator_analytics_logs for all
  using (public.is_admin())
  with check (public.is_admin());

-- Withdrawals: creator reads own, admin full access (requests via RPC)
drop policy if exists withdrawals_select on public.withdrawals;
create policy withdrawals_select
  on public.withdrawals for select
  using (creator_id = auth.uid() or public.is_admin());

drop policy if exists withdrawals_admin_update on public.withdrawals;
create policy withdrawals_admin_update
  on public.withdrawals for update
  using (public.is_admin())
  with check (public.is_admin());

-- Site Settings: public read, admin write
drop policy if exists site_settings_select_public on public.site_settings;
create policy site_settings_select_public
  on public.site_settings for select
  using (true);

drop policy if exists site_settings_admin_update on public.site_settings;
create policy site_settings_admin_update
  on public.site_settings for update
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. Atomic SECURITY DEFINER RPCs
-- -----------------------------------------------------------------------------

create or replace function public.increment_script_install(p_script_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('app.rpc_bypass', 'on', true);

  update public.scripts
  set installs_count = installs_count + 1
  where id = p_script_id;

  if found then
    insert into public.script_daily_stats (script_id, stat_date, installs, get_script_clicks)
    values (p_script_id, current_date, 1, 0)
    on conflict (script_id, stat_date)
    do update set installs = public.script_daily_stats.installs + 1;
  end if;
end;
$$;

create or replace function public.increment_get_script_click(p_script_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('app.rpc_bypass', 'on', true);

  update public.scripts
  set get_script_clicks = get_script_clicks + 1
  where id = p_script_id;

  if found then
    insert into public.script_daily_stats (script_id, stat_date, installs, get_script_clicks)
    values (p_script_id, current_date, 0, 1)
    on conflict (script_id, stat_date)
    do update set get_script_clicks = public.script_daily_stats.get_script_clicks + 1;
  end if;
end;
$$;

create or replace function public.submit_script_vote(
  p_script_id uuid,
  p_vote text,
  p_prev_vote text default null
)
returns table (likes_count int, dislikes_count int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_like_delta int := 0;
  v_dislike_delta int := 0;
begin
  if p_vote not in ('like', 'dislike') then
    raise exception 'Invalid vote type: %', p_vote;
  end if;

  if p_prev_vote = p_vote then
    if p_vote = 'like' then
      v_like_delta := -1;
    else
      v_dislike_delta := -1;
    end if;
  else
    if p_prev_vote = 'like' then
      v_like_delta := v_like_delta - 1;
    elsif p_prev_vote = 'dislike' then
      v_dislike_delta := v_dislike_delta - 1;
    end if;

    if p_vote = 'like' then
      v_like_delta := v_like_delta + 1;
    else
      v_dislike_delta := v_dislike_delta + 1;
    end if;
  end if;

  perform set_config('app.rpc_bypass', 'on', true);

  return query
  update public.scripts s
  set
    likes_count = greatest(0, s.likes_count + v_like_delta),
    dislikes_count = greatest(0, s.dislikes_count + v_dislike_delta)
  where s.id = p_script_id
  returning s.likes_count, s.dislikes_count;
end;
$$;

create or replace function public.toggle_creator_follow(
  p_creator_id uuid,
  p_delta int
)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bounded_delta int := case when p_delta >= 0 then 1 else -1 end;
  v_next_count int;
begin
  perform set_config('app.rpc_bypass', 'on', true);

  update public.profiles
  set followers_count = greatest(0, followers_count + v_bounded_delta)
  where id = p_creator_id
  returning followers_count into v_next_count;

  return coalesce(v_next_count, 0);
end;
$$;

create or replace function public.request_withdrawal(
  p_amount numeric,
  p_method text,
  p_address text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_balance numeric(10, 2);
  v_role text;
  v_withdrawal_id uuid;
  v_clean_amount numeric(10, 2) := round(p_amount, 2);
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if v_clean_amount is null or v_clean_amount <= 0 then
    raise exception 'Withdrawal amount must be greater than zero';
  end if;
  if length(trim(coalesce(p_address, ''))) < 3 then
    raise exception 'Valid payout address is required';
  end if;

  select available_balance, role
  into v_balance, v_role
  from public.profiles
  where id = v_uid
  for update;

  if not found or v_role in ('pending', 'suspended') then
    raise exception 'Creator account is not eligible for withdrawals';
  end if;

  if v_balance < v_clean_amount then
    raise exception 'Insufficient available balance';
  end if;

  perform set_config('app.rpc_bypass', 'on', true);

  update public.profiles
  set
    available_balance = available_balance - v_clean_amount,
    payout_method = p_method,
    payout_address = trim(p_address)
  where id = v_uid;

  insert into public.withdrawals (
    creator_id,
    amount,
    payout_method,
    payout_address,
    status
  )
  values (
    v_uid,
    v_clean_amount,
    p_method,
    trim(p_address),
    'pending'
  )
  returning id into v_withdrawal_id;

  return v_withdrawal_id;
end;
$$;

create or replace function public.admin_log_3day_stats(
  p_creator_id uuid,
  p_log_date date,
  p_views int,
  p_clicks int,
  p_payout numeric
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_log_id uuid;
  v_clean_payout numeric(10, 2) := round(greatest(0, p_payout), 2);
begin
  if not public.is_admin() then
    raise exception 'Admin permission required';
  end if;

  perform set_config('app.rpc_bypass', 'on', true);

  insert into public.creator_analytics_logs (
    creator_id,
    log_date,
    views,
    clicks,
    payout_amount
  )
  values (
    p_creator_id,
    p_log_date,
    greatest(0, p_views),
    greatest(0, p_clicks),
    v_clean_payout
  )
  returning id into v_log_id;

  if v_clean_payout > 0 then
    update public.profiles
    set available_balance = available_balance + v_clean_payout
    where id = p_creator_id;
  end if;

  return v_log_id;
end;
$$;

create or replace function public.admin_process_withdrawal(
  p_withdrawal_id uuid,
  p_action text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wd public.withdrawals%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Admin permission required';
  end if;

  if p_action not in ('paid', 'rejected') then
    raise exception 'Invalid withdrawal action: %', p_action;
  end if;

  select * into v_wd
  from public.withdrawals
  where id = p_withdrawal_id
  for update;

  if not found then
    raise exception 'Withdrawal request not found';
  end if;

  if v_wd.status <> 'pending' then
    raise exception 'Withdrawal request already processed';
  end if;

  perform set_config('app.rpc_bypass', 'on', true);

  update public.withdrawals
  set
    status = p_action,
    admin_note = coalesce(p_note, admin_note),
    processed_at = now()
  where id = p_withdrawal_id;

  if p_action = 'paid' then
    update public.profiles
    set total_paid = total_paid + v_wd.amount
    where id = v_wd.creator_id;
  elsif p_action = 'rejected' then
    update public.profiles
    set available_balance = available_balance + v_wd.amount
    where id = v_wd.creator_id;
  end if;
end;
$$;

grant execute on function public.increment_script_install(uuid) to anon, authenticated;
grant execute on function public.increment_get_script_click(uuid) to anon, authenticated;
grant execute on function public.submit_script_vote(uuid, text, text) to anon, authenticated;
grant execute on function public.toggle_creator_follow(uuid, int) to anon, authenticated;
grant execute on function public.request_withdrawal(numeric, text, text) to authenticated;
grant execute on function public.admin_log_3day_stats(uuid, date, int, int, numeric) to authenticated;
grant execute on function public.admin_process_withdrawal(uuid, text, text) to authenticated;
