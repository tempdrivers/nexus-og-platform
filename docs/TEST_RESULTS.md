# TEST RESULTS

**Date:** 2026-12-04  
**Environment:** Windows (local workspace)  
**Target install present:** `C:\Users\Elo\Downloads\windows-20.00\20.00`

## Automated / executed checks

| Test | Result | Evidence |
|---|---:|---|
| Launcher frontend TypeScript/Vite build | PASS | `npx vite build` in `apps/launcher` completed successfully (`dist/` produced). |
| Web/admin Vite build | PASS | `npx vite build` in `apps/web` completed successfully (`dist/` produced). |
| Backend compile (NestJS/TS/Prisma) | PASS | `npx prisma generate` + `npx tsc -p tsconfig.json` completed. |
| Tauri MSI build | PASS | `tauri build --bundles msi` completed (MSI produced). |
| MSI artifact produced | PASS | `deliverables/NEXUS-OG-SETUP.msi` (2,576,384 bytes). |
| Launcher EXE artifact produced | PASS | `deliverables/NEXUS-OG-LAUNCHER.exe`. |
| SHA-256 checksums generated | PASS | `deliverables/SHA256SUMS.txt`. |
| Local 20.00 build marker detection (actual files) | PASS | `20.00/Cloud/cloudcontent.json` => `++Fortnite+Release-20.00-CL-19458861` (Version 20.00, CL 19458861). |
| Required binaries present in local install | PASS | `FortniteClient-Win64-Shipping.exe`, `FortniteLauncher.exe`, `Cloud/cloudcontent.json`, `Engine/Binaries/Win64/CrashReportClient.exe` found. |
| Launcher app launch (desktop) | PASS | `NEXUS-OG-LAUNCHER.exe` started (process observed). Screenshot: `deliverables/screenshot-home.png`. |
| Web app smoke render | PASS | Built web served and opened for smoke test; screenshot: `deliverables/screenshot-web.png`. |
| Direct Fortnite exe launch test (actual exe) | PASS (process started) / LIMITATION | Starting `FortniteClient-Win64-Shipping.exe` directly spawned the process (PID observed). However, the Epic-distributed 20.00 client then handed off to Epic Games Launcher (EpicGamesLauncher/EpicWebHelper processes observed). This is original client behavior; NEXUS does not bypass Epic services. |

## Static/logic verification (code review)

| Test | Result | Notes |
|---|---:|---|
| No localhost default in launcher/web config | PASS | Defaults use `https://nexus-og-api.onrender.com` and `https://nexus-og-web.pages.dev`. |
| No hosts-file edits | PASS | No code touches hosts file. |
| No DLL injection / auth bypass code | PASS | Launch path uses direct `Command::new(shipping_exe).spawn()` only. |
| Version gate before launch | PASS | Launch blocked unless detected build matches 20.00-CL-19458861. |
| No Fortnite file modification logic | PASS | App reads/verifies; does not write into install folder. |

## Important limitation (observed)
- **Epic handoff on direct launch:** The real Fortnite 20.00 shipping executable is an Epic-distributed client. When launched directly, it may trigger Epic Games Launcher. NEXUS cannot prevent this without prohibited measures (auth bypass/injection/patching/hosts redirection), which are intentionally not implemented.
- **Real matchmaking in Fortnite 20.00:** Not possible to validate as "working" through this launcher alone. Matchmaking/online play for an old Chapter 3 build requires an authorized compatible backend environment and is outside what a compliant launcher can guarantee. NEXUS does not fake matchmaking.

## Not fully run (external dependencies)
- Live backend with real Postgres/Redis credentials (needs Neon/Upstash/Render deployment env vars).
- Public web/backend deployment (requires your cloud account auth; deploy configs provided).
- Clean-VM MSI install/uninstall/upgrade run.