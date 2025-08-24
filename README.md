# Money Tug-of-War (Expo + Supabase)

Two friends compete on daily tasks. Miss a task? Your friend’s **virtual** balance increases by $1. No real money transfers — settle offline. The app is fun, playful, and polished — think Duolingo + Habitica vibes with a clean, professional UI.

## Stack
- Expo (React Native) + TypeScript + expo-router
- Supabase (Auth, Postgres, RLS, Realtime, Storage)
- Animations with Reanimated + react-native-svg
- Local notifications for smart reminders
- Quick photo proof uploads (Supabase Storage)

## Quickstart

```bash
# 1) Unzip and install
npm install

# 2) Copy env and fill Supabase creds
cp .env.example .env
# edit .env with your SUPABASE_URL + SUPABASE_ANON_KEY

# 3) Apply DB schema & policies in Supabase SQL editor
#    - Open supabase/schema.sql (run it)
#    - Open supabase/policies.sql (run it)
#    - Create a Storage bucket named `proofs`

# (Optional) Enable pg_cron per supabase/README_SQL.md

# 4) Run the app
npx expo start
```

## Notes

- **Onboarding & Pairing:** Create a join code or scan QR; pairs cap at 2 members. Default penalty is `$1` per missed task (configurable in DB).
- **Task Management:** Natural language quick add like `"Gym 7pm daily"`. Each task is owned by its **assignee** (the one who must complete it).
- **Completion & Proof:** One‑tap ✅ complete, optional **Photo Proof** upload, Pomodoro timer.
- **Balance Logic:** When a task **misses** its deadline, an `events` row credits the other friend by the pair’s `penalty_cents`. Balances are computed since the last **Settle Up**.
- **Weekly Recap:** Balance swings chart, category breakdown, confetti on settlement. `Settle Up` simply resets the rolling window via `pairs.settled_at = now()`.

### Production Tips
- Enable Google/Apple OAuth providers in Supabase Auth and configure your redirect (deep link scheme from `app.config.ts`).
- For better rope/coin effects, tweak the spring/animation parameters in `components/RopeTug.tsx`.
- If you want server‑driven reminders, move the `process_overdue_tasks()` call to an Edge Function / cron.

MIT License — have fun tugging! 🎉
