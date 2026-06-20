# 🐱 StudyPet

A cozy, pixel-art study-productivity web app for students. Run task-based
Pomodoro timers, earn **Apples** for completed sessions, and care for a pixel
cat companion.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS** and
**Supabase** (Postgres + Auth, Google sign-in only). Designed to deploy on
**Vercel**.

## Features (MVP)

- **Task-based timer** — name a task, pick a duration (30/60/90/120 min or
  custom), and start a focus session. Refresh-safe (uses absolute timestamps).
- **Break system** — take a 5/10/15-minute break that pauses and then resumes
  your study timer automatically.
- **Extend time** — add +5/+10/+15 or a custom amount mid-session.
- **Task history** — completed and abandoned sessions are saved with date,
  total time, status, and apples earned.
- **Pixel cat companion** — always visible; tap to pet for a free reaction.
- **Apple rewards** — `floor(minutes / 30) × 10` apples, granted only on full
  completion (validated server-side).
- **Feed & interact** — spend apples to feed, give a treat, or play with the cat.

> The cosmetic **Item Shop** is intentionally not built yet, but the economy
> (`src/lib/rewards.ts`) and schema leave room for it.

## Tech stack

| Concern        | Choice                                   |
| -------------- | ---------------------------------------- |
| Framework      | Next.js 16 (App Router), React 19, TS    |
| Styling        | Tailwind CSS v4                          |
| Backend / Auth | Supabase (Postgres, RLS, Google OAuth)   |
| Hosting        | Vercel                                   |

---

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to <https://supabase.com> → **New project**.
2. Once ready, open **SQL Editor → New query**, paste the contents of
   [`supabase/schema.sql`](supabase/schema.sql), and **Run**. This creates the
   `profiles`, `tasks`, and `pet` tables, RLS policies, the reward functions
   (`complete_task`, `spend_apples`), and the new-user seed trigger.

### 3. Enable Google sign-in

1. In **Google Cloud Console** → *APIs & Services → Credentials* → create an
   **OAuth 2.0 Client ID** (type: Web application).
2. Under **Authorized redirect URIs** add your Supabase callback:
   `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. In **Supabase → Authentication → Providers → Google**, paste the Client ID
   and Client Secret and enable it.
4. In **Supabase → Authentication → URL Configuration**, set the **Site URL** to
   `http://localhost:3000` for dev (add your Vercel URL later) and add both to
   the **Redirect URLs** allowlist.

### 4. Environment variables

Copy the example and fill in values from **Supabase → Project Settings → API**:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-public-key>
```

### 5. Run

```bash
npm run dev
```

Open <http://localhost:3000>, sign in with Google, and start studying.

> **Tip for testing rewards quickly:** create a task with a 1-minute custom
> duration to watch a session complete and apples get credited without waiting.

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. In **Vercel**, *Add New → Project* and import the repo.
3. Add the two `NEXT_PUBLIC_SUPABASE_*` environment variables.
4. Deploy. Then add the deployed domain (e.g. `https://your-app.vercel.app`) to
   **Supabase → Authentication → URL Configuration** (Site URL / Redirect URLs).
   The Google OAuth redirect URI stays the Supabase callback — it does not need
   the Vercel domain.

---

## Project structure

```
src/
  app/
    page.tsx               # redirects based on auth
    login/                 # Google sign-in
    auth/callback/         # OAuth code exchange
    study/                 # main app (server component → StudyApp)
  components/
    StudyApp.tsx           # client orchestrator (state, mutations)
    timer/ tasks/ pet/ ui/ # feature components
  hooks/
    useStudySession.ts     # refresh-safe timer state machine
  lib/
    supabase/              # browser + server clients, proxy session helper
    rewards.ts             # apple economy (single source of truth)
    timer.ts  types.ts
  proxy.ts                 # route protection + session refresh
supabase/
  schema.sql               # tables, RLS, functions, trigger
```
