# COMPATIBILITY REPORT
**Project:** NEXUS OG FORTNITE — v20.00 Launcher & Platform  
**Target client:** Fortnite 20.00 (`++Fortnite+Release-20.00-CL-19458861`)  
**Date:** 2026-12-04  
**Authoring context:** Static/source review from public repositories and public project pages (no live gameplay session against Epic services was performed).

## Scope and rules applied
- The actual target is the existing Fortnite Chapter 3 Season 2 client (20.00-CL-19458861).
- No Fortnite game files are redistributed.
- No anti-cheat bypass, authentication bypass, DLL injection, protected executable patching, or hosts-file manipulation is implemented.
- "Working" in this report means "verified as a real project/reference with stated support or source evidence"; it does **not** mean a bypass-capable end-to-end OGFN session was validated in this workspace.

## Evidence snapshot (local)
- Local install inspected: `C:\Users\Elo\Downloads\windows-20.00\20.00`
- Build marker: `Cloud/cloudcontent.json` -> `BuildVersion: ++Fortnite+Release-20.00-CL-19458861` (matches target exactly)
- Main binaries present: `FortniteGame/Binaries/Win64/FortniteClient-Win64-Shipping.exe` (214,720,480 bytes), `FortniteLauncher.exe` (5,923,808 bytes)
- Result: **Target build is identifiable and manageable by file/version inspection.**

## Projects investigated

### 1) ATLAS Backend (cipherfps/ATLAS-Backend)
- Repo: https://github.com/cipherfps/ATLAS-Backend
- Observed metadata: public GitHub repo; "Multi-Feature Universal Backend for OGFN"; stars/forks present; topics include fortnite/ogfn. (Also fork/network references visible: itzkera/ATLAS-Backend fork exists.)
- License: **No clear top-level license file surfaced in the GitHub metadata snippet reviewed** (GitHub page did not show a license badge in the summary captured). Treat as **all-rights-reserved / permission required** until a license is confirmed.
- Supported builds: repository markets itself as "universal backend for OGFN" but no explicit verified matrix confirming 20.00-CL-19458861 was captured in the reviewed summary.
- Dependencies/modules (high level, from repo description/tree signals): TypeScript/Dart/C++/CMake mixed project with backend + tooling components.
- Reuse decision: **REFERENCE ONLY (not imported).** License unclear; feature claims unverified for 20.00; project ecosystem commonly pairs with non-compliant launcher workflows.
- 20.00 compatibility status: **UNSUPPORTED / UNVERIFIED for this project’s compliant integration.**

### 2) ATLAS Link (cipherfps/ATLAS-Link) (related ecosystem project)
- Repo: https://github.com/cipherfps/ATLAS-Link
- License: **Custom attribution license ("Other")**. README states: fork of Reboot Launcher (Auties00); includes credits to LawinServer and NeoNiteV2; public forks/releases/rebrands must keep visible credit to ATLAS Link and contributors; third-party inherited code remains under own licenses.
- Supported builds: launcher/library UX for "older Fortnite builds" generally; no authoritative statement proving compliant direct-launch support for 20.00 without its normal OGFN workflow.
- Modules: build library, archives links, launching, backend helpers (LawinServer/Neonite), DLL/console options, plugins/mods, Discord RPC.
- Reuse decision: **REFERENCE ONLY.** License allows reuse with attribution constraints, but codebase/workflow includes components (embedded backends/DLL tooling) that conflict with this project's "no bypass/injection/hosts" rules. UX patterns referenced only.
- 20.00 compatibility status: **PARTIALLY RELEVANT as UX reference; NOT integrated.**

### 3) Velocity OGFN
- Repo: **No canonical, verifiable GitHub repository identified** during research for "Velocity OGFN" matching the requested target.
- License: Unknown (no verified source).
- Supported builds: Unknown.
- Reuse decision: **NOT USED.**
- 20.00 compatibility status: **UNVERIFIED / NOT FOUND.**

### 4) Erbium (plooshi/Erbium) / "Erbium Lategame" ecosystem
- Repo: https://github.com/plooshi/Erbium
- License: **GPL-3.0**.
- Stated support (README): supports 3.4 (S3) to 19.40 (C3S1); **partial support for 1.7.2-3.3 and 20.00 (C3S2) to 30.00 (C5S3)**.
- Modules: universal gameserver (C/C++), configuration, late-game related behavior in forks/community builds.
- "Erbium Lategame" note: community forks (e.g. seysores/Erbium-Quality-of-life-changes, BSD-3-Clause fork) advertise lategame adjustments; this is not the same as official upstream support.
- Reuse decision: **REFERENCE ONLY (not imported/bundled).** GPL-3.0 would impose copyleft obligations on derived distribution; more importantly, Erbium is a gameserver used in OGFN ecosystems that typically require non-compliant client-side bypass/injection/redirect flows to connect a real client. That conflicts with project constraints.
- 20.00 compatibility status: **PARTIAL (upstream-stated) for Erbium itself; UNSUPPORTED for compliant NEXUS integration (no bypass/injection).**

### 5) LawinServer (referenced by ATLAS Link / ecosystem)
- Repo: https://github.com/Lawin0129/LawinServer (referenced publicly by Reboot/ATLAS ecosystem)
- License: commonly MIT in ecosystem references; verify before reuse.
- Supported builds: broad OGFN backend emulator; not a compliant official Epic backend.
- Reuse decision: **REFERENCE ONLY.** Requires client redirection/proxying patterns that conflict with "no hosts file / no auth bypass" rules.
- 20.00 compatibility status: **REFERENCE ONLY / NOT INTEGRATED.**

### 6) Project Reboot (Milxnor/Project-Reboot-3.0) / Reboot Launcher (Auties00/Reboot-Launcher)
- Repos: https://github.com/Milxnor/Project-Reboot-3.0 , https://github.com/Auties00/Reboot-Launcher
- License: Reboot 3.0 is BSD-3-Clause; Reboot Launcher license not clearly shown in summary metadata (treat as verify-before-reuse).
- Stated support: Reboot 3.0 targets S3-S15 (per repo description) — **does not cover 20.00**. Reboot Launcher is a general GUI/CLI launcher.
- Reuse decision: **REFERENCE ONLY.** Not compatible with 20.00 target and normal usage involves non-compliant injection/redirect flows.
- 20.00 compatibility status: **UNSUPPORTED for target build.**

## Compatibility matrix (summary)

| Component | Source | License | 20.00-CL-19458861 | Decision | Notes |
|---|---|---|---:|---|---|
| Local Fortnite install detection | Local files / cloudcontent.json | N/A (local data) | ✅ Verified | INTEGRATED | Exact build detected from cloudcontent.json. |
| NEXUS Launcher (this project) | This repo | Project license (see repo) | ✅ Verified (management/launch UI) | INTEGRATED | Manages existing install; no injection/bypass. |
| NEXUS Backend/Web/Admin (this project) | This repo | Project license | ✅ Verified (platform services) | INTEGRATED | Online-deployable platform services; no game traffic interception. |
| ATLAS Backend | cipherfps/ATLAS-Backend | Unclear | ❓ Unverified | REFERENCE ONLY | No verified 20.00-compliant integration; license unclear. |
| ATLAS Link | cipherfps/ATLAS-Link | Custom attribution ("Other") | ❓ Partial (UX reference) | REFERENCE ONLY | UX reference only; workflow conflicts with constraints. |
| Velocity OGFN | Not found | Unknown | ❌ Not found | NOT USED | No canonical source verified. |
| Erbium | plooshi/Erbium | GPL-3.0 | ⚠️ Partial (upstream claim) | REFERENCE ONLY | Upstream says partial 20.00; not safely/compliantly integrable here. |
| LawinServer | Lawin0129/LawinServer | Verify (MIT commonly cited) | ❓ Unverified for compliant use | REFERENCE ONLY | Auth-redirect model conflicts with constraints. |
| Project Reboot 3.0 | Milxnor/Project-Reboot-3.0 | BSD-3-Clause | ❌ Unsupported | NOT USED | S3-S15 only. |

## What is actually implemented (verified working in this delivery)
- Fortnite 20.00 install detection by folder structure + `cloudcontent.json` build ID.
- Build/version display and compatibility status (supported target vs unknown/mismatch).
- Missing-file/integrity checks for required 20.00 files.
- Launcher settings persistence (local app data) and installation selection.
- Online-configured backend/web endpoints (no localhost/hosts-file dependency in product defaults).
- Admin/platform data model and APIs for accounts/profiles/catalog/shop/news/stats (platform-managed data).
- MSI packaging configuration for launcher (Tauri/WiX bundle target).

## Partially supported / requires further testing
- Direct launch of `FortniteClient-Win64-Shipping.exe` on end-user machines: depends on a legitimately installed, compatible, authorized environment. NEXUS only starts the existing executable; it does not make an incompatible/private setup work.
- Arena/Endgame/matchmaking/parties/friends as *Fortnite-native live gameplay features*: **not claimed as working**. Platform provides management/metadata/stat tracking surfaces only where backed by NEXUS backend data.

## Unsupported / intentionally not implemented
- Downloading/providing Fortnite builds.
- DLL injection, memory patching, SSL pinning bypass, anti-cheat bypass.
- Epic authentication bypass or hosts-file redirection.
- Unlocking paid cosmetics on real Epic accounts.
- Fake "matchmaking ready" / in-UI matchmaking for real Fortnite matches.
- Silent updates or silent modification of Fortnite installation files.

## Legal / attribution notes
- Fortnite and Epic Games are trademarks of Epic Games, Inc. NEXUS OG is an independent community management platform and is not affiliated with or endorsed by Epic Games.
- ATLAS Link is a fork of Reboot Launcher (Auties00) and credits LawinServer/NeoNiteV2 per its README; if any ATLAS Link code were reused, its custom attribution license would require visible credit.
- Erbium is GPL-3.0; no Erbium code is included in this delivery.
- Project Reboot 3.0 is BSD-3-Clause; no Reboot code is included in this delivery.
