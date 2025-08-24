-- Enable RLS
alter table profiles enable row level security;
alter table pairs enable row level security;
alter table pair_members enable row level security;
alter table tasks enable row level security;
alter table events enable row level security;

-- Profiles: users can select their own and their pair friend's by join
create policy "profiles_select_self_or_pair"
on profiles for select
using (
  id = auth.uid()
  or exists (
    select 1 from pair_members pm1
    join pair_members pm2 on pm1.pair_id = pm2.pair_id
    where pm1.user_id = auth.uid() and pm2.user_id = profiles.id
  )
);

-- Pairs: members can select
create policy "pairs_select_members"
on pairs for select
using (exists (select 1 from pair_members pm where pm.pair_id = id and pm.user_id = auth.uid()));

-- Allow anyone to insert a new pair via RPC (security definer), so we can keep insert open to authenticated
create policy "pairs_insert_creator"
on pairs for insert
with check (created_by = auth.uid());

-- Pair members: select & insert by RPC (we also allow direct insert if joining yourself)
create policy "pair_members_select_self"
on pair_members for select
using (user_id = auth.uid() or exists (select 1 from pair_members pm where pm.pair_id = pair_members.pair_id and pm.user_id = auth.uid()));

create policy "pair_members_insert_self"
on pair_members for insert
with check (user_id = auth.uid());

-- Tasks: pair members can select; insert/update only by pair members
create policy "tasks_select_members"
on tasks for select
using (exists (select 1 from pair_members pm where pm.pair_id = tasks.pair_id and pm.user_id = auth.uid()));

create policy "tasks_insert_members"
on tasks for insert
with check (exists (select 1 from pair_members pm where pm.pair_id = tasks.pair_id and pm.user_id = auth.uid()));

create policy "tasks_update_members"
on tasks for update
using (exists (select 1 from pair_members pm where pm.pair_id = tasks.pair_id and pm.user_id = auth.uid()))
with check (true);

-- Events: pair members can select; inserts are done via RPC (security definer)
create policy "events_select_members"
on events for select
using (exists (select 1 from pair_members pm where pm.pair_id = events.pair_id and pm.user_id = auth.uid()));

-- Storage (proof images): create policies on storage.objects for bucket 'proofs'
-- (Create the bucket in Dashboard → Storage first)
-- List/Read access for pair members (simplified public read acceptable if using signed URLs)
create policy "storage_read_proofs" on storage.objects
for select using ( bucket_id = 'proofs' );

create policy "storage_insert_proofs" on storage.objects
for insert with check ( bucket_id = 'proofs' );

create policy "storage_update_proofs" on storage.objects
for update using ( bucket_id = 'proofs' )
with check ( bucket_id = 'proofs' );
