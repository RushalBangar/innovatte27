# QueueLess — AI Public Queue Management Platform

**QueueLess** is a mobile-first, online-first Progressive Web App (PWA) and real-time backend for coordinating public service queues—starting with **hospital OPDs** and adaptable to **banks, ration (PDS) centres, and government/RTO offices**.

> **Emergency Notice:** QueueLess is **not** for medical emergencies. Patients experiencing a medical emergency should go straight to **Casualty / ER** or call **108 / 112**—never book a queue token.

---

## Core Features

### Citizens (Zero Login Required)
- **Direct Booking:** No login wall—citizens can browse centres and reserve up to **3 named patient tokens** per centre on one device (for parents/caregivers).
- **Nearby Load Finder:** Compare centres in **List**, **Map** (Leaflet + OpenStreetMap), or **Compare** mode ranked by wait + distance.
- **Digital Boarding-Pass Token:** QR code pass, live progress bar, queue-position check-in deadline (*before fewer than 10 people are ahead*), Web Audio turn chime, browser notification prompt, post-visit 1–5 star ratings, and recent token history.
- **Voice Assistant (Marathi / Hindi / English):** Uses the browser Web Speech API (`mr-IN`, `hi-IN`, `en-IN`) with quick-tap fallbacks.
- **Multilingual UI:** Built-in **English**, **Hindi**, and **Marathi** language switcher.

### Walk-In Kiosk Mode
- Touch-friendly reception screen for visitors without smartphones to generate printable QR tokens into the same live queue (automatically marked checked in).

### Operators (3-Tier RBAC via Supabase Auth)
- **Centre Admin (1:1 Scoped):** Strictly scoped to their assigned centre—manage services/departments, counters, **on-site QR token check-in**, **staff approval for Elderly/PwD priority**, **configurable walk-in vs. online quota** (default 70% walk-in), **missed-turn re-queueing (+3 spots without stalling counters)**, and **Crowd Emergency Mode** safety alerts.
- **Super Admin (Platform Owner):** Onboard, edit, hide/activate, or delete service centres and manage the 1 assigned admin per centre.

### Analytics & ML (Transparent Method Demo)
- **Split Conformal Wait-Time Intervals:** 60/20/20 train/calibration/test split computing conformal 80% intervals and empirical coverage % (`RandomForestRegressor`).
- **Peak-Hour Demand & No-Show Risk:** `GradientBoostingRegressor` and `LogisticRegression` (with a NumPy fallback if `scikit-learn` DLLs are blocked locally).
- **Rule-Based Anomaly Detection:** Live checks for crowd emergencies, bottlenecks, counter load surges, and elevated missed-turn rates.

> **Honest Data Status:** Current ML charts and error metrics run on **synthetic baseline data** as a method demonstration. Real-world accuracy claims (ML vs. simple queuing formula `people × avg_time ÷ open_counters`) wait for a **1-week single-clinic pilot**. SMS alerts run in **`[TEST SMS]`** mode pending India **DLT registration** / WhatsApp template approval.

---

## Architecture

```mermaid
flowchart LR
  Citizen["Citizen / Kiosk PWA<br/>(React + Vite on Vercel)"] <-->|REST + WebSockets| API["FastAPI Backend<br/>(Render)"]
  Admin["Admin / Super Admin<br/>(Supabase Auth JWT)"] <-->|REST + WebSockets| API
  API <--> DB["Supabase PostgreSQL<br/>(RLS + app_metadata RBAC)"]
  API <--> ML["scikit-learn Engine<br/>(Split Conformal + Anomaly Checks)"]
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Framer Motion, Leaflet/OpenStreetMap, Recharts, `qrcode.react`, `vite-plugin-pwa` (Workbox `NetworkFirst`), Web Speech API, `@supabase/supabase-js` |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic, WebSockets, PyJWT (JWKS verification) |
| **AI / ML** | NumPy, `scikit-learn` (`RandomForestRegressor`, `LogisticRegression`, `GradientBoostingRegressor`) |
| **Database & Auth** | Supabase PostgreSQL (Row Level Security) + Supabase Auth (Email & Google OAuth) |
| **Deployment** | Vercel (frontend), Render (backend), GitHub Actions |

---

## Repository Structure

```text
.
├── frontend/               # React + Vite + Tailwind PWA (Vercel root)
│   ├── src/
│   │   ├── components/     # Views (Landing, Discover, MyToken, Admin, SuperAdmin, Analytics, Kiosk, VoiceAssistant)
│   │   ├── context/        # QueueContext (state, localStorage persistence, WebSockets, API calls)
│   │   ├── data/           # Translations (EN/HI/MR) & initial seed data
│   │   └── lib/            # api.js & supabase.js clients
│   ├── .env.example
│   ├── vercel.json
│   └── vite.config.js
├── backend/                # FastAPI + WebSockets + scikit-learn (Render root)
│   ├── app/                # main.py, auth.py, config.py, db.py, ml.py, schemas.py, seed.py, ws.py
│   ├── .env.example
│   ├── Dockerfile
│   ├── requirements.txt
│   └── supabase_schema.sql
├── .github/workflows/      # Optional bidirectional repo auto-sync
├── DEPLOYMENT.md           # Full Supabase + Render + Vercel deployment guide
├── CONTRIBUTING.md         # Collaboration & workflow guidelines
├── render.yaml             # Render Blueprint config
└── LICENSE                 # MIT License
```

---

## Local Development

### 1. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:5173`. Without `.env` keys filled, the frontend runs smoothly in local resilient mode with `localStorage` persistence.

### 2. Backend
```bash
cd backend
cp .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Health check: `http://127.0.0.1:8000/api/health`

---

## Deployment

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for step-by-step instructions covering:
1. Running `backend/supabase_schema.sql` and enabling Auth/RLS in **Supabase**.
2. Deploying `backend/` via `render.yaml` on **Render**.
3. Deploying `frontend/` (`Root Directory: frontend`) on **Vercel**.

---

## Roadmap / Known Gaps

- Run `backend/migrations_v2.sql` in Supabase SQL Editor if upgrading an older database so all v2 columns (`active`, `walk_in_quota_pct`, `crowd_emergency`, `checked_in`, `priority_status`, `missed_count`, `served_at`, `rating`) are present.
- Move 1-to-1 `centre_admins` directory from client state into a dedicated Supabase table/route.
- Replace `[TEST SMS]` with a production SMS/WhatsApp provider (after India DLT registration / approved WhatsApp templates).
- Conduct a **1-week single-clinic pilot** to replace synthetic data in `queue_history` and benchmark conformal ML against the baseline queuing formula.

---

## License

Licensed under the [MIT License](LICENSE).
