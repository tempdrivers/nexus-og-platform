# NEXUS OG FORTNITE — v20.00 Launcher & Platform

**NEXUS OG** is a premium Windows launcher and online platform for managing an **existing, legitimately obtained Fortnite 20.00 (CL-19458861)** installation.

> **This is not a new game and not a Fortnite remake.**  
> NEXUS manages and launches the real Fortnite client you already have. It does **not** distribute Fortnite game files.

## Target build
- **Fortnite:** 20.00 (Chapter 3 Season 2)
- **Build:** `++Fortnite+Release-20.00-CL-19458861`
- **CL:** `19458861`

## What is included
- **Windows Launcher (Tauri 2 + React + TypeScript + Rust)** — `apps/launcher`
- **Online Backend (NestJS + TypeScript + Prisma/PostgreSQL)** — `apps/backend`
- **Website + Admin Dashboard (React + Vite)** — `apps/web`
- **MSI installer config (Tauri/WiX bundle)** — built artifact in `deliverables/`
- **Docs** — compatibility report, deployment, test results, development status

## Key features (verified / implemented)
- Detects an existing Fortnite 20.00 install by folder structure + `Cloud/cloudcontent.json` build ID.
- Shows version/build/compatibility status (compatible / mismatch / missing / unknown).
- Verifies required files and reports missing files/warnings.
- Persistent launcher settings (local app data).
- Premium futuristic UI (dark navy/cyan, animated transitions).
- Direct launch of the existing `FortniteClient-Win64-Shipping.exe` **only after verified target-build check**.
- Online platform API for news, catalog, status, stats/leaderboard, auth, and admin controls.
- Admin dashboard (web `/admin`) with role-protected API.

## Safety / compliance (important)
- ✅ No Fortnite game files bundled or downloaded.
- ✅ No anti-cheat bypass.
- ✅ No authentication bypass.
- ✅ No DLL injection / memory patching.
- ✅ No hosts file edits.
- ✅ No silent updates or silent modification of Fortnite files.
- ✅ Online HTTPS endpoints by default (no localhost dependency).
- ✅ Matchmaking is **not** faked in the launcher UI.

## Deliverables
- `deliverables/NEXUS-OG-SETUP.msi` — Windows installer (launcher only)
- `deliverables/NEXUS-OG-LAUNCHER.exe` — launcher executable
- `deliverables/SHA256SUMS.txt` — checksums
- Full source code in this repository

## Quick start (development)

### Launcher (desktop)
```powershell
cd apps/launcher
pnpm install
pnpm tauri dev
```

### Web / Admin
```powershell
cd apps/web
pnpm install
pnpm dev
```
Set `VITE_API_BASE_URL` to your deployed backend URL.

### Backend (NestJS)
```powershell
cd apps/backend
npm install
# set DATABASE_URL + JWT_SECRET in .env
npx prisma db push
npm run dev
```

## Free online deployment
See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
- **API:** Render (free) + Neon Postgres (free)
- **Web/Admin:** Cloudflare Pages (free)
- **No localhost / no hosts file** required.

## Docs
- [`docs/COMPATIBILITY_REPORT.md`](docs/COMPATIBILITY_REPORT.md)
- [`docs/DEVELOPMENT_STATUS.md`](docs/DEVELOPMENT_STATUS.md)
- [`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md)
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)

## Legal
NEXUS OG is an independent community management platform. It is **not affiliated with, endorsed by, or sponsored by Epic Games, Inc.**  
Fortnite is a trademark of Epic Games, Inc. Use only Fortnite content/installations you are legally entitled to use.