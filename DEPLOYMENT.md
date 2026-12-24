# QueueLess Deployment Guide

Stack:
- **Frontend:** React + Vite + Tailwind PWA → **Vercel**
- **Backend:** FastAPI + WebSocket + scikit-learn → **Render**
- **Database + Auth:** **Supabase** (Postgres + RLS + Supabase Auth with `app_metadata` roles)

## 1. Set up Supabase (Database + Auth + RLS)
1. Create a new project at https://supabase.com.
2. Open **SQL Editor** → paste and run [backend/supabase_schema.sql](backend/supabase_schema.sql).
   - Creates all 6 tables, indexes, seed rows, explicit Data API `GRANT`s, and RLS policies using `TO authenticated`, `(select auth.uid())`, and `app_metadata.role` (never `user_metadata`).
3. Go to **Project Settings → API Keys** and copy:
   - `Project URL` → `SUPABASE_URL` / `VITE_SUPABASE_URL`
   - **Publishable key** (`sb_publishable_...`) → `VITE_SUPABASE_PUBLISHABLE_KEY` *(safe for frontend)*
   - **Secret key** (`sb_secret_...`) → `SUPABASE_SECRET_KEY` *(backend only — NEVER expose in `VITE_*`!)*
4. Go to **Authentication → Sign In / Providers**:
   - Enable **Email** (and optionally **Google** OAuth).
5. Go to **Authentication → URL Configuration**:
   - Add `http://127.0.0.1:5173/**`, `http://localhost:5173/**`, and your deployed `https://your-app.vercel.app/**` to **Redirect URLs**.
6. To grant `admin` or `super_admin` roles to a signed-up user, run in SQL Editor:
   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role": "super_admin"}'::jsonb
   where email = 'owner@queueless.in';
   ```
   *(Have the user sign out and back in to refresh their JWT.)*

## 2. Deploy Backend to Render
1. Push this repository to GitHub.
2. In https://render.com, click **New → Blueprint** and select this repo (reads `render.yaml`).
3. Fill in:
   - `CORS_ORIGINS` = `https://your-app.vercel.app`
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY` (`sb_secret_...`)
   - `ALLOW_DEMO_AUTH` = `false` in production (or `true` for open demo mode)
4. Verify `https://your-api.onrender.com/api/health` returns `{"status":"ok","dbMode":"supabase","authMode":"supabase","mlReady":true}`.

## 3. Deploy Frontend to Vercel
1. In https://vercel.com, click **Add New → Project** and import this repo.
2. Set **Root Directory** to `frontend` (`frontend/vercel.json` handles SPA rewrites).
3. Add Environment Variables:
   - `VITE_API_BASE_URL` = `https://your-api.onrender.com`
   - `VITE_WS_BASE_URL` = `wss://your-api.onrender.com`
   - `VITE_SUPABASE_URL` = `https://<project-ref>.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_...`
4. Deploy! Copy your Vercel URL into Render's `CORS_ORIGINS` and Supabase **Redirect URLs**.

## Protected Routes
- **Frontend (`ProtectedRoute.jsx`):**
  - `My Token` → requires authenticated Supabase session
  - `Admin` → requires `app_metadata.role` in `['admin', 'super_admin']`
  - `Super Admin` → requires `app_metadata.role === 'super_admin'`
- **Backend (`app/auth.py`):**
  - Verifies Bearer JWTs via `supabase.auth.get_user(token)` (with JWKS `ES256`/`RS256` fallback).
  - `POST /api/tokens`, `POST /api/tokens/{id}/cancel` → authenticated user (cancel checks owner or admin).
  - `GET /api/tokens/verify/{code}`, `POST .../advance`, `POST .../toggle` → `admin` or `super_admin` only.
- When `VITE_SUPABASE_*` / `SUPABASE_*` env vars aren't filled yet, both frontend and backend gracefully run in demo mode (`dbMode: "memory"`, `authMode: "demo"`).
