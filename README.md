# Bus Pass Management System

A full-stack web application for managing bus passes — students and commuters can apply for passes online, and admins can approve or reject applications, manage routes, and view statistics.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, TailwindCSS 4, Wouter, TanStack Query |
| Backend | Express 5, Node.js, Pino logger |
| Database | PostgreSQL (Drizzle ORM) |
| Auth | JWT (JSON Web Tokens) + bcrypt |
| Monorepo | pnpm workspaces |

---

## Project Structure

```
bus-pass-management-system/
├── artifacts/
│   ├── api-server/          # Express 5 REST API (port 8080)
│   └── bus-pass/            # React + Vite frontend (port 3000)
├── lib/
│   ├── db/                  # Drizzle ORM schema + migrations
│   ├── api-spec/            # OpenAPI spec (openapi.yaml)
│   ├── api-zod/             # Auto-generated Zod validators
│   └── api-client-react/    # Auto-generated React Query hooks
├── pnpm-workspace.yaml
├── package.json
└── tsconfig.base.json
```

---

## Prerequisites

Before you start, make sure you have:

- **Node.js** v20 or later → [nodejs.org](https://nodejs.org)
- **pnpm** v10 → run `npm install -g pnpm@latest`
- A **PostgreSQL** database — either:
  - Local PostgreSQL v15+ installed on your machine, **or**
  - A free [Supabase](https://supabase.com) project (no local install needed)

---

## Step 1 — Extract & Install

Extract the downloaded archive and install all dependencies:
Note if you dont have download pnpm then install
```
npm install -g pnpm   
```
```powershell
# Windows (PowerShell)
pnpm install
```

```bash
# macOS / Linux
pnpm install
```

> If you see warnings about `bcrypt` or `esbuild` build scripts, run:
> ```
> pnpm approve-builds
> ```
> Select `bcrypt` and `esbuild` to allow them.

---

## Step 2 — Database Setup

### Option A — Local PostgreSQL

Create a database:

```sql
-- Run in psql or pgAdmin
CREATE DATABASE bus_pass_db;
```

### Option B — Supabase (recommended, no install needed)

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Choose a name and set a strong password
3. Once created, go to **Settings → Database → Connection string → URI tab**
4. Copy the connection string — it looks like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxx.supabase.co:5432/postgres
   ```
   Or use the **pooler** (recommended for apps):
   ```
   postgresql://postgres.xxxxxxxxxxxx:[YOUR-PASSWORD]@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
   ```

---

## Step 3 — Configure Environment Variables

Create the file `artifacts/api-server/.env` (copy from `.env.example`):

```env
PORT=8080
SESSION_SECRET=replace-this-with-any-long-random-string-32-chars-minimum

# --- Option A: Local PostgreSQL ---
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/bus_pass_db

# --- Option B: Supabase ---
# SUPABASE_DATABASE_URL=postgresql://postgres.xxxxxxxxxxxx:YourPassword@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

> The frontend (`artifacts/bus-pass/`) needs **no `.env` file** — it defaults to port 3000 automatically.

---

## Step 4 — Push Database Schema

This creates all tables in your database (users, passes, routes):

```powershell
pnpm --filter @workspace/db push
```

Expected output:
```
Reading config file '...\lib\db\drizzle.config.ts'
[✓] Changes applied
```

> If you see "No schema files found", make sure `lib/db/src/schema/index.ts` exists and your `.env` file is correctly placed at `artifacts/api-server/.env`.

---

## Step 5 — Run the Application

You need **two terminal windows** running at the same time.

### Terminal 1 — API Server (backend)

```powershell
pnpm --filter @workspace/api-server run dev
```

You should see:
```
Server listening  port: 8080
```

### Terminal 2 — Frontend

```powershell
pnpm --filter @workspace/bus-pass run dev
```

You should see:
```
VITE v7.x.x  ready in xxx ms
➜  Local: http://localhost:3000/
```

Open **http://localhost:3000** in your browser.

---

## Step 6 — First Login

Use these credentials to log in as admin:

| Field | Value |
|---|---|
| Email | `subhamkarn300@gmail.com` |
| Password | `SUbham@@21` |

> If login fails, the admin user may not exist yet. The admin account is created automatically when the API server starts for the first time and connects to the database.

---

## Admin Features

Once logged in as admin you can:

- **Dashboard** — view total users, passes, pending applications, active routes
- **Manage Passes** — approve or reject bus pass applications
- **Manage Routes** — add, edit, and delete bus routes
- **Manage Users** — view all registered users

## User Features

Regular users can:

- **Register / Login**
- **Apply for a Bus Pass** — select route, upload details
- **Track Application Status** — pending / approved / rejected
- **View Active Pass** — see pass details and validity

---

## Common Issues & Fixes

### `sh is not recognized` on Windows

The old preinstall script used Linux `sh`. This is fixed in this version — just run `pnpm install` normally.

### `PORT environment variable is required`

This is fixed — `vite.config.ts` now defaults to port 3000 if `PORT` is not set.

### `No schema files found`

Make sure you are running the push command from the **project root** (`bpms/`), not from inside `lib/db/`:

```powershell
# Correct — run from bpms/
pnpm --filter @workspace/db push

# Wrong — do not cd into lib/db first
```

### `No database URL configured`

Check that `artifacts/api-server/.env` exists and contains either `DATABASE_URL` or `SUPABASE_DATABASE_URL`.

### `password authentication failed`

Your database password in the `.env` file is incorrect. Double-check it matches what you set in Supabase or your local PostgreSQL.

### `ELIFECYCLE` / build errors on first install

Run `pnpm approve-builds` and allow `bcrypt` and `esbuild` to run their build scripts, then run `pnpm install` again.

---

## Useful Commands

| Command | Description |
|---|---|
| `pnpm install` | Install all dependencies |
| `pnpm --filter @workspace/db push` | Push schema to database |
| `pnpm --filter @workspace/api-server run dev` | Start API server (port 8080) |
| `pnpm --filter @workspace/bus-pass run dev` | Start frontend (port 3000) |
| `pnpm --filter @workspace/api-server run build` | Build API for production |
| `pnpm --filter @workspace/bus-pass run build` | Build frontend for production |
| `pnpm run typecheck` | Full TypeScript type check |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API client from OpenAPI spec |

---

## Environment Variables Reference

### `artifacts/api-server/.env`

| Variable | Required | Description |
|---|---|---|
| `PORT` | Yes | Port for the API server (use `8080`) |
| `SESSION_SECRET` | Yes | Secret key for signing JWT tokens — any long random string |
| `DATABASE_URL` | One of these | PostgreSQL connection string (local) |
| `SUPABASE_DATABASE_URL` | One of these | Supabase connection string (takes priority over DATABASE_URL) |

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login and receive JWT |
| `GET` | `/api/auth/me` | Get current user profile |
| `GET` | `/api/passes` | List all passes (admin) or own passes (user) |
| `POST` | `/api/passes` | Apply for a bus pass |
| `PATCH` | `/api/passes/:id/status` | Approve or reject a pass (admin only) |
| `GET` | `/api/routes` | List all bus routes |
| `POST` | `/api/routes` | Create a new route (admin only) |
| `PUT` | `/api/routes/:id` | Update a route (admin only) |
| `DELETE` | `/api/routes/:id` | Delete a route (admin only) |
| `GET` | `/api/admin/stats` | Dashboard stats (admin only) |
| `GET` | `/api/admin/users` | List all users (admin only) |
