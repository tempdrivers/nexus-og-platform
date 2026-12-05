# DEPLOYMENT (FREE / ONLINE)

This project is designed so the launcher/web use **online HTTPS endpoints** (no localhost, no hosts file).

## 1) Backend API (NestJS) — Render (free)

1. Create a free PostgreSQL database on **Neon** (or Supabase Postgres).
2. Copy the connection string (SSL required) into `DATABASE_URL`.
3. Push this repo to GitHub.
4. In Render, create a new **Blueprint** or Web Service from `apps/backend`.
   - Build command: `npm install && npx prisma generate && npm run build`
   - Start command: `npx prisma db push && npm run start`
5. Set env vars:
   - `DATABASE_URL` = your Neon connection string
   - `JWT_SECRET` = long random secret
   - `CORS_ORIGINS` = your web/admin origins
   - `PUBLIC_API_URL` = your Render URL (e.g. `https://nexus-og-api.onrender.com`)
   - `PUBLIC_WEB_URL` = your Pages URL

The API will be available at `https://<your-service>.onrender.com`.

## 2) Web + Admin Dashboard — Cloudflare Pages (free)

1. Create a Cloudflare Pages project from `apps/web`.
2. Build settings:
   - Build command: `npm install && npm run build`
   - Output directory: `dist`
3. Env var:
   - `VITE_API_BASE_URL=https://<your-render-api>.onrender.com`
4. Deploy. The admin dashboard is at `/admin`.

## 3) Launcher configuration

The launcher defaults to online URLs:
- API: `https://nexus-og-api.onrender.com`
- Web: `https://nexus-og-web.pages.dev`

Users (or you) can change these in **Settings** to your deployed URLs. No localhost and no hosts file are used.

## 4) Create an admin user

1. Register a normal user via `POST /v1/auth/register`.
2. Promote the user in Postgres:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```

Then sign in at `/admin`.

## 5) MSI distribution

Distribute `deliverables/NEXUS-OG-SETUP.msi` via GitHub Releases or your website. The MSI installs only the NEXUS launcher (no Fortnite files).