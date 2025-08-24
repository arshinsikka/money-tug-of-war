-- Extensions
create extension if not exists pgcrypto;

-- Profiles (one row per auth user)
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz default now()
);

-- Create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, display_name) values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Pair, code & membership
create table if not exists pairs (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  penalty_cents int not null default 100,
  settled_at timestamptz default 'epoch',
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz default now()
);

create table if not exists pair_members (
  pair_id uuid references pairs(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (pair_id, user_id)
);

-- Tasks
create type task_status as enum ('pending','completed','missed');
create type task_category as enum ('Work','Study','Fitness','Habit');

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  pair_id uuid references pairs(id) on delete cascade,
  title text not null,
  category task_category not null default 'Habit',
  due_at timestamptz not null,
  recurrence text not null default 'NONE', -- 'DAILY' or 'NONE'
  status task_status not null default 'pending',
  created_by uuid references profiles(id) on delete set null,
  assignee_id uuid references profiles(id) on delete set null,
  completed_by uuid references profiles(id) on delete set null,
  completed_at timestamptz,
  requires_proof boolean default false,
  proof_url text,
  pomodoro_minutes int default 25,
  created_at timestamptz default now()
);

-- Events (balance changes)
create type event_reason as enum ('miss','adjust','settle');

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  pair_id uuid references pairs(id) on delete cascade,
  task_id uuid references tasks(id) on delete set null,
  from_user uuid references profiles(id) on delete set null,
  to_user uuid references profiles(id) on delete set null,
  amount_cents int not null,
  reason event_reason not null,
  created_at timestamptz default now()
);

-- Helper: current user's pair (+ me/friend)
create or replace function get_my_pair()
returns json as $$
declare
  pid uuid;
  me_rec profiles%rowtype;
  friend_rec profiles%rowtype;
  p_rec pairs%rowtype;
begin
  select pm.pair_id into pid from pair_members pm where pm.user_id = auth.uid() limit 1;
  if pid is null then
    return null;
  end if;

  select * into p_rec from pairs where id = pid;
  select * into me_rec from profiles where id = auth.uid();
  select pr.* into friend_rec from profiles pr
    join pair_members pm on pm.user_id = pr.id
   where pm.pair_id = pid and pr.id <> auth.uid() limit 1;

  return json_build_object('pair', row_to_json(p_rec), 'me', row_to_json(me_rec), 'friend', row_to_json(friend_rec));
end;
$$ language plpgsql security definer;

-- Create or get pair by code; ensure membership for current user (max 2 members)
create or replace function create_or_get_pair(join_code text)
returns void as $$
declare
  pid uuid;
  member_count int;
begin
  select id into pid from pairs where code = join_code;
  if pid is null then
    insert into pairs (code, created_by) values (join_code, auth.uid()) returning id into pid;
  end if;

  select count(*) into member_count from pair_members where pair_id = pid;
  if not exists (select 1 from pair_members where pair_id = pid and user_id = auth.uid()) then
    if member_count >= 2 then
      raise exception 'Pair is full';
    end if;
    insert into pair_members (pair_id, user_id) values (pid, auth.uid());
  end if;
end;
$$ language plpgsql security definer;

-- Join existing pair by code
create or replace function join_pair_by_code(join_code text)
returns void as $$
declare
  pid uuid;
  member_count int;
begin
  select id into pid from pairs where code = join_code;
  if pid is null then
    raise exception 'Invalid code';
  end if;
  select count(*) into member_count from pair_members where pair_id = pid;
  if member_count >= 2 then
    raise exception 'Pair is full';
  end if;
  if not exists (select 1 from pair_members where pair_id = pid and user_id = auth.uid()) then
    insert into pair_members (pair_id, user_id) values (pid, auth.uid());
  end if;
end;
$$ language plpgsql security definer;

-- Add task quickly (assignee = current user)
create or replace function add_task_quick(title text, due_at timestamptz, category task_category, recurrence text, pomodoro_minutes int)
returns uuid as $$
declare
  pid uuid;
  tid uuid;
begin
  select pm.pair_id into pid from pair_members pm where pm.user_id = auth.uid() limit 1;
  if pid is null then raise exception 'Not paired'; end if;

  insert into tasks (pair_id, title, category, due_at, recurrence, created_by, assignee_id, pomodoro_minutes)
  values (pid, title, category, due_at, recurrence, auth.uid(), auth.uid(), pomodoro_minutes)
  returning id into tid;
  return tid;
end;
$$ language plpgsql security definer;

-- Complete task (only assignee can complete)
create or replace function complete_task(task_id uuid)
returns void as $$
declare
  t tasks%rowtype;
begin
  select * into t from tasks where id = task_id;
  if t.id is null then raise exception 'Task not found'; end if;
  if t.assignee_id <> auth.uid() then raise exception 'Only assignee can complete'; end if;
  if t.status <> 'pending' then return; end if;

  update tasks set status='completed', completed_by=auth.uid(), completed_at=now() where id = task_id;

  -- For DAILY recurrence, clone to next day
  if t.recurrence = 'DAILY' then
    insert into tasks (pair_id, title, category, due_at, recurrence, created_by, assignee_id, pomodoro_minutes)
    values (t.pair_id, t.title, t.category, t.due_at + interval '1 day', t.recurrence, t.created_by, t.assignee_id, t.pomodoro_minutes);
  end if;
end;
$$ language plpgsql security definer;

-- Process overdue tasks: mark missed and emit events
create or replace procedure process_overdue_tasks()
language plpgsql security definer as $$
declare
  rec record;
  p pairs%rowtype;
  other uuid;
begin
  for rec in
    select * from tasks
     where status='pending' and due_at < now()
  loop
    update tasks set status='missed' where id = rec.id;
    -- find other user in pair
    select * into p from pairs where id = rec.pair_id;
    select pm.user_id into other from pair_members pm where pm.pair_id = rec.pair_id and pm.user_id <> rec.assignee_id limit 1;
    if other is not null then
      insert into events (pair_id, task_id, from_user, to_user, amount_cents, reason)
      values (rec.pair_id, rec.id, rec.assignee_id, other, p.penalty_cents, 'miss');
    end if;

    -- For DAILY recurrence, clone to next day even if missed
    if rec.recurrence = 'DAILY' then
      insert into tasks (pair_id, title, category, due_at, recurrence, created_by, assignee_id, pomodoro_minutes)
      values (rec.pair_id, rec.title, rec.category, rec.due_at + interval '1 day', rec.recurrence, rec.created_by, rec.assignee_id, rec.pomodoro_minutes);
    end if;
  end loop;
end;
$$;

-- Balances since last settlement
create or replace function get_balances()
returns json as $$
declare
  pid uuid;
  settled timestamptz;
  me uuid;
  me_owed int;
  i_owe int;
begin
  me := auth.uid();
  select pm.pair_id into pid from pair_members pm where pm.user_id = me limit 1;
  if pid is null then return json_build_object('meOwedCents',0,'iOweCents',0); end if;
  select settled_at into settled from pairs where id = pid;

  select coalesce(sum(amount_cents),0) into me_owed from events where pair_id=pid and to_user=me and created_at>settled;
  select coalesce(sum(amount_cents),0) into i_owe from events where pair_id=pid and from_user=me and created_at>settled;

  return json_build_object('meOwedCents', me_owed, 'iOweCents', i_owe);
end;
$$ language plpgsql security definer;

-- Weekly events with net sign for current user
create or replace function list_week_events()
returns table (created_at timestamptz, net_to_me_cents int) as $$
declare
  pid uuid;
  me uuid;
  settled timestamptz;
begin
  me := auth.uid();
  select pm.pair_id into pid from pair_members pm where pm.user_id = me limit 1;
  if pid is null then return; end if;
  select settled_at into settled from pairs where id = pid;

  return query
    select e.created_at,
           case when e.to_user = me then e.amount_cents
                when e.from_user = me then -e.amount_cents
                else 0 end as net_to_me_cents
      from events e
     where e.pair_id = pid
       and e.created_at > greatest(settled, now() - interval '7 days')
     order by e.created_at asc;
end;
$$ language plpgsql security definer;

-- Category breakdown over last 7 days
create or replace function category_breakdown()
returns table (category text, saves_cents int, losses_cents int) as $$
declare
  pid uuid;
  me uuid;
  settled timestamptz;
begin
  me := auth.uid();
  select pm.pair_id into pid from pair_members pm where pm.user_id = me limit 1;
  if pid is null then return; end if;
  select settled_at into settled from pairs where id = pid;

  return query
  with ev as (
    select e.*, t.category::text
      from events e
      left join tasks t on t.id = e.task_id
     where e.pair_id = pid and e.created_at > greatest(settled, now() - interval '7 days')
  )
  select coalesce(category,'Unknown') as category,
         coalesce(sum(case when to_user = me then amount_cents end),0) as saves_cents,
         coalesce(sum(case when from_user = me then amount_cents end),0) as losses_cents
    from ev
   group by 1
   order by 1;
end;
$$ language plpgsql security definer;

-- List current tasks (pending) for the pair
create or replace function list_tasks()
returns setof tasks as $$
declare
  pid uuid;
begin
  select pm.pair_id into pid from pair_members pm where pm.user_id = auth.uid() limit 1;
  if pid is null then return; end if;
  return query select * from tasks where pair_id = pid and status='pending' order by due_at asc;
end;
$$ language plpgsql security definer;

-- Settle pair: just set settled_at to now (balances compute after that timestamp)
create or replace function settle_pair()
returns void as $$
declare
  pid uuid;
begin
  select pm.pair_id into pid from pair_members pm where pm.user_id = auth.uid() limit 1;
  if pid is null then raise exception 'Not paired'; end if;
  update pairs set settled_at = now() where id = pid;
end;
$$ language plpgsql security definer;
