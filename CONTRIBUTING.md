# Contributing to QueueLess

Thanks for contributing to **QueueLess**! Here is our simple team workflow to keep `frontend/` and `backend/` clean and conflict-free.

## Ownership & Layout
- **`frontend/`** — React + Vite + Tailwind PWA (Vercel).
- **`backend/`** — FastAPI + WebSockets + `scikit-learn` + Supabase SQL (Render).

## Before Pushing
1. **Frontend changes:** Run a production build check inside `frontend/`:
   ```bash
   cd frontend
   npm run build
   ```
2. **Backend changes:** Verify Python syntax inside `backend/`:
   ```bash
   python -m py_compile backend/app/*.py
   ```
3. **Never commit secrets:** Keep `.env` files local. Only commit `.env.example` placeholders (`SUPABASE_SECRET_KEY` stays strictly in Render, never in `VITE_*`).

## Commit Message Style
Use clear prefixes:
- `feat:` new feature
- `fix:` bug fix
- `perf:` performance optimization
- `style:` UI/visual change
- `chore:` config, dependencies, maintenance
- `docs:` README or documentation updates

## Repository Auto-Sync Note
If using the optional `.github/workflows/auto-sync.yml` between two collaborator repositories:
- Each repository needs a **Classic PAT** (`repo` + `workflow` scopes) saved as `secrets.SYNC_TOKEN`.
- Set `vars.PEER_REPO` to `<owner>/<repo>` (without `https://github.com/`).
- Commits containing `[skip-sync]` are ignored to prevent push loops.
