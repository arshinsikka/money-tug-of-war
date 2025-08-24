# Supabase SQL Setup

1) Run `schema.sql` to create tables, types, triggers, and RPC functions.
2) Run `policies.sql` to enable RLS and grant access to pair members.
3) Create a **Storage bucket** named `proofs` in Supabase Dashboard → Storage.
4) (Optional) Auto-mark overdue tasks every 5 minutes using `pg_cron`:

```sql
create extension if not exists pg_cron;

select cron.schedule('*/5 * * * *', $$
  call process_overdue_tasks();
$$);
```
