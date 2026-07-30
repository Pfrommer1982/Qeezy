# Development seed strategy

Repeatable fixtures for local development and automated testing.

---

## Purpose

Provide stable demo data so developers and tests can work without manual setup. Seed is **not** for production tenants.

---

## Command

```bash
pnpm db:seed
```

Safe to re-run — all operations are **idempotent upserts** on fixed IDs.

---

## Entities created

| Entity         | ID constant           | Description                               |
| -------------- | --------------------- | ----------------------------------------- |
| **Company**    | `DEMO_IDS.company`    | Demo Schildersbedrijf                     |
| **User**       | `DEMO_IDS.user`       | demo@qeezy.dev ( auth linked in Slice 2 ) |
| **Membership** | `DEMO_IDS.membership` | Owner role                                |
| **Customer**   | `DEMO_IDS.customer`   | Demo Klant                                |
| **Project**    | `DEMO_IDS.project`    | Schilderwerk demo woning ( draft )        |

Constants live in `prisma/seed.constants.ts` — import in tests for stable references.

---

## Safety guards

| Guard                  | Behaviour                            |
| ---------------------- | ------------------------------------ |
| `NODE_ENV=production`  | Seed throws unless `ALLOW_SEED=true` |
| Missing `DATABASE_URL` | Seed throws with clear message       |

---

## Reset workflow ( dev only )

```bash
pnpm db:reset
```

Runs `prisma migrate reset` ( drops data ) + seed. **Never** use in production.

---

## Testing usage

Unit tests mock the database layer. Integration tests ( future ) may:

1. Run against local Supabase after `db:seed`
2. Import `DEMO_IDS` to assert tenant-scoped queries

---

## Related

- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- `prisma/seed.ts`
