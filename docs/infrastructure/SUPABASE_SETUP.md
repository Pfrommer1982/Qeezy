# Supabase setup — Qeezy

Development database infrastructure for Sprint 2 Slice 1.

---

## 1. Create a Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and create a project.
2. Choose **EU region** ( GDPR alignment for production path ).
3. Save the database password securely.

---

## 2. Connection string

In Supabase: **Project Settings → Database → Connection string → URI**.

For **Prisma migrate, seed, and local dev**, use **Direct connection** ( port **5432** ):

```
postgresql://postgres:[YOUR-PASSWORD]@db.[project-ref].supabase.co:5432/postgres
```

Example for project `dattwvfefrdzbandeulm`:

```
postgresql://postgres:[YOUR-PASSWORD]@db.dattwvfefrdzbandeulm.supabase.co:5432/postgres
```

Set in `.env`:

```env
DATABASE_URL=postgresql://postgres:...@db.dattwvfefrdzbandeulm.supabase.co:5432/postgres
```

**Important:**

- Paste the **full URI** from Supabase — no placeholder text like `[PASSWORD]`.
- If your password contains special characters (`@`, `#`, `%`, etc.), [URL-encode](https://developer.mozilla.org/en-US/docs/Glossary/Percent-encoding) them.
- Do **not** use the session pooler URL ( port 6543 ) for `prisma migrate` unless you know the implications.

All database commands (`db:generate`, `db:migrate`, `db:seed`) and `/api/health` read **`DATABASE_URL` only**.

---

## 3. Prisma 7 driver adapter

Qeezy uses Prisma 7 with the official PostgreSQL driver adapter (`@prisma/adapter-pg` + `pg`).

All database access goes through **one factory**:

- `app/lib/db/create-prisma-client.ts` — creates `PrismaClient({ adapter })` using `process.env.DATABASE_URL`
- `app/lib/db/prisma.client.ts` — server singleton + health ping
- `prisma/seed.ts` — uses the same factory
- `prisma.config.ts` — reads `DATABASE_URL` for migrations

Never instantiate `new PrismaClient()` without the adapter.

---

## 4. Local setup

```bash
cp .env.example .env
# Set DATABASE_URL in .env

pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Verify:

```bash
curl http://localhost:3000/api/health
# { "status": "ok", "db": "ok" }
```

---

## 5. Scripts

| Command                  | Description                                |
| ------------------------ | ------------------------------------------ |
| `pnpm db:generate`       | Generate Prisma client                     |
| `pnpm db:migrate`        | Apply pending migrations ( dev )           |
| `pnpm db:migrate:deploy` | Apply migrations ( CI / staging )          |
| `pnpm db:seed`           | Run development seed                       |
| `pnpm db:reset`          | Reset DB + migrate + seed ( **dev only** ) |
| `pnpm db:studio`         | Open Prisma Studio                         |

---

## 6. CI

GitHub Actions does **not** require a live database. `pnpm db:generate` uses a placeholder URL when `DATABASE_URL` is unset. The health endpoint returns `db: "unconfigured"` when `DATABASE_URL` is absent.

---

## 7. Security

- Never commit `.env`
- Never run `db:seed` in production without explicit `ALLOW_SEED=true`
- Service role keys ( Slice 2+ ) stay server-side only

---

## Related

- [SEED_STRATEGY.md](./SEED_STRATEGY.md)
- [SPRINT_2_IMPLEMENTATION_PLAN.md](../architecture/SPRINT_2_IMPLEMENTATION_PLAN.md)
