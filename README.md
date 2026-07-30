# Qeezy

Slimme software waarmee vakbedrijven sneller, eenvoudiger en betrouwbaarder calculaties en offertes kunnen maken.

## Project Status

**Sprint 2 — Slice 2** ( authentication )

Previous: Sprint 2 Slice 1 — database infrastructure ( complete )

## Tech Stack

- Nuxt 4 + TypeScript (strict)
- Tailwind CSS
- `@nuxtjs/i18n` (Dutch default, English scaffold)
- Vitest + Playwright
- PWA via `@vite-pwa/nuxt`
- GitHub Actions CI

See [TECH_STACK.md](./TECH_STACK.md) for the full stack.

## Architecture

Qeezy follows a layered architecture:

```
Presentation → Feature → Service → Lib (Adapter) → Infrastructure
```

See [PROJECT_MEMORY.md](./PROJECT_MEMORY.md) and [docs/adr/001-frontend-structure.md](./docs/adr/001-frontend-structure.md).

## Setup

Requires **Node.js 22+** (see `.nvmrc`). Node 20 triggers a deprecation warning from `@supabase/supabase-js`.

```bash
cp .env.example .env
# Configure DATABASE_URL — see docs/infrastructure/SUPABASE_SETUP.md

pnpm install
pnpm db:migrate
pnpm db:seed   # optional: demo data for local dev
pnpm dev
```

## Database Setup

Prisma connects to Supabase via the **Direct Connection** (session pooler, port **5432**). Set `DATABASE_URL` in `.env` before running any database commands.

**Do not use the Transaction Pooler (port 6543)** for `prisma migrate` or `prisma db seed` — it will hang or fail. Always use port 5432.

If your database password contains special characters (e.g. `!`, `@`, `#`), they must be **URL-encoded** in `DATABASE_URL` (e.g. `!` → `%21`).

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Verify the connection: `GET /api/health` should return `{ "status": "ok", "db": "ok" }`.

## Authentication Setup

Configure Supabase Auth in `.env`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
NUXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NUXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NUXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Google login:** enable the Google provider in Supabase (Authentication → Providers) and add redirect URL `http://localhost:3000/api/auth/callback` under Authentication → URL Configuration.

Auth routes: `/login`, `/signup`, `/forgot-password`, `/reset-password`. Session API: `GET /api/auth/session`, current user: `GET /api/auth/me`.

Protected pages use SSR route middleware; see [docs/infrastructure/AUTH_SECURITY.md](./docs/infrastructure/AUTH_SECURITY.md) for rate limits, recovery flow, and proxy settings (`TRUST_PROXY`).

For detailed Supabase configuration, see [docs/infrastructure/SUPABASE_SETUP.md](./docs/infrastructure/SUPABASE_SETUP.md).

## Database

| Command            | Description                      |
| ------------------ | -------------------------------- |
| `pnpm db:generate` | Generate Prisma client           |
| `pnpm db:migrate`  | Apply migrations ( development ) |
| `pnpm db:seed`     | Seed demo data ( dev only )      |
| `pnpm db:reset`    | Reset DB + migrate + seed        |
| `pnpm db:studio`   | Open Prisma Studio               |

See [docs/infrastructure/SUPABASE_SETUP.md](./docs/infrastructure/SUPABASE_SETUP.md).

## Scripts

| Command         | Description                |
| --------------- | -------------------------- |
| `pnpm dev`      | Start development server   |
| `pnpm build`    | Production build           |
| `pnpm preview`  | Preview production build   |
| `pnpm lint`     | Run ESLint                 |
| `pnpm format`   | Format with Prettier       |
| `pnpm test`     | Run unit tests (Vitest)    |
| `pnpm test:e2e` | Run E2E tests (Playwright) |

## Documentation

- [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)
- [DOMAIN_MODEL.md](./DOMAIN_MODEL.md)
- [PROJECT_PRINCIPLES.md](./PROJECT_PRINCIPLES.md)
- [PROJECT_MEMORY.md](./PROJECT_MEMORY.md)
- [docs/conventions/naming.md](./docs/conventions/naming.md)
