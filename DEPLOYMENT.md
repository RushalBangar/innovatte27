# QueueLess Deployment Guide

Stack:
- **Frontend:** React + Vite + Tailwind PWA → **Vercel**
- **Backend:** FastAPI + WebSocket + scikit-learn + Firebase Admin → **Render**
- **Database:** **Supabase** (Postgres)
- **Auth:** **Firebase Authentication** (Google Sign-In)

## 1. Set up Supabase (Database)
1. Create a new project at https://supabase.com.
2. Open **SQL Editor** → paste and run [backend/supabase_schema.sql](backend/supabase_schema.sql).
3. Copy from **Project Settings → API**:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret, backend only!)

## 2. Set up Firebase Auth
1. Create a project at https://console.firebase.google.com.
2. Enable **Authentication → Sign-in method → Google**.
3. Register a Web App and copy the config values into `frontend/.env` (see `frontend/.env.example`):
   - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
4. Under **Project Settings → Service accounts → Generate new private key**, download the JSON file and either:
   - Paste its minified JSON content into `FIREBASE_SERVICE_ACCOUNT_JSON` on Render, OR
   - Save it locally as `backend/firebase-service-account.json` (git-ignored) and set `FIREBASE_SERVICE_ACCOUNT_PATH=firebase-service-account.json`.
5. In **Authentication → Settings → Authorized domains**, add your deployed Vercel domain (`*.vercel.app` or custom domain).

## 3. Deploy Backend to Render
1. Push this repository to GitHub.
2. In https://render.com, click **New → Blueprint** and select this repo (it detects `render.yaml`).
3. Fill in the environment variables:
   - `CORS_ORIGINS` = `https://your-app.vercel.app`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_SERVICE_ACCOUNT_JSON`
   - `ALLOW_DEMO_AUTH` = `true` (or `false` to require Firebase sign-in strictly)
4. After deploy, verify `https://your-api.onrender.com/api/health` returns `{"status":"ok","dbMode":"supabase","authMode":"firebase","mlReady":true}`.

## 4. Deploy Frontend to Vercel
1. In https://vercel.com, click **Add New → Project** and import this repo.
2. Set **Root Directory** to `frontend` (Framework: Vite; `frontend/vercel.json` is already included for SPA rewrites).
3. Add Environment Variables:
   - `VITE_API_BASE_URL` = `https://your-api.onrender.com`
   - `VITE_WS_BASE_URL` = `wss://your-api.onrender.com`
   - All `VITE_FIREBASE_*` variables from step 2.
4. Deploy! Copy your Vercel URL back into Render's `CORS_ORIGINS` and Firebase's Authorized Domains.

## Local Development
Backend:
```powershell
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```
Frontend:
```powershell
npm --prefix frontend run dev -- --host 127.0.0.1 --port 5173
```
Note: If Supabase or Firebase env vars are not filled yet, the backend automatically runs with a seeded in-memory store (`dbMode: "memory"`) and demo auth (`authMode: "demo"`) while still running the real scikit-learn ML models and WebSocket server.
