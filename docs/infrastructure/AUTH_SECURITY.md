# Authentication security

Sprint 2 hardening notes for route protection, rate limiting, and password recovery.

---

## Route protection strategy

Protected pages (`/`, `/dashboard`, …) are guarded by **global Nuxt route middleware** (`app/middleware/auth.global.ts`) on **both SSR and client navigation**.

Flow:

1. Middleware calls `useSession().ensureSession()`, which performs a single deduplicated request to `/api/auth/session`.
2. Session cookies are forwarded automatically through `useRequestFetch()` during SSR.
3. Unauthenticated access to protected routes returns an HTTP **302** to `/login?redirect=<safe-path>`.
4. Authenticated access to guest-only routes (`/login`, `/signup`, …) redirects to `/dashboard` or a validated `redirect` query param.
5. Open redirects are blocked by `sanitizeReturnPath()` — only internal protected paths are allowed.

API routes remain protected separately by `server/middleware/auth.ts` (fail-closed when Supabase is not configured).

The previous client-only plugin startup fetch was removed to avoid duplicate session requests.

---

## Rate limiting

Implementation: `server/lib/rate-limit/` + `server/utils/auth-rate-limit.ts`

| Endpoint | IP limit | Account limit |
| -------- | -------- | ------------- |
| login | 10 / 15 min | 5 / 15 min |
| signup | 5 / hour | — |
| forgot-password | 3 / hour | 3 / hour |
| reset-password | 5 / hour | — |
| recovery-init | 5 / hour | — |
| oauth-init (`/api/auth/google`) | 20 / hour | — |

Rejected requests return **HTTP 429** with code `AUTH_RATE_LIMITED` and a `Retry-After` header (seconds).

Forgot-password always responds with `{ success: true }` unless rate-limited, to avoid email enumeration.

### Storage limitations

The default store is **in-memory and process-local** (`MemoryRateLimitStore`). Limits reset on deploy/restart and are **not shared across instances**. Replace the store with Redis (or similar) for multi-instance production without changing route handlers.

---

## Password recovery flow

1. User requests reset via `/api/auth/forgot-password`.
2. Supabase e-mail link opens `/reset-password#access_token=…&refresh_token=…&type=recovery`.
3. Client immediately POSTs tokens **once** to `/api/auth/recovery/init` (exchange endpoint).
4. Server validates tokens via `AuthorizationService.validateRecoveryTokens()` (Supabase `setSession` + `getUser`).
5. Valid recovery state is stored in short-lived **HTTP-only** cookie `qeezy-recovery-state` (`SameSite=Strict`, 15 minutes).
6. URL hash is cleared client-side; tokens are not kept in Vue state, `localStorage`, or `sessionStorage`.
7. `/api/auth/reset-password` accepts `{ password }` only and reads recovery credentials from the cookie.
8. Successful reset finalizes recovery state (replay prevention), clears session cookies, and forces a fresh login.

---

## Deployment proxy assumptions

Set `TRUST_PROXY=true` **only** when Qeezy runs behind a trusted reverse proxy that:

- strips untrusted `X-Forwarded-For` values, and
- sets `X-Forwarded-For` or `X-Real-IP` to the real client address.

When `TRUST_PROXY` is not `true`, rate limiting uses the direct connection IP and ignores forwarded headers.

---

## Deferred multi-instance concerns

| Concern | Current behaviour | Production follow-up |
| ------- | ----------------- | -------------------- |
| Rate limits | Per-process memory | Shared store (Redis) |
| Refresh dedup | Per-process memory | Sticky sessions or shared lock |
| Recovery replay nonces | Per-process memory | Shared store with TTL |

---

## Related files

- `app/middleware/auth.global.ts`
- `app/utils/auth-routes.ts`
- `server/middleware/auth.ts`
- `server/utils/auth-rate-limit.ts`
- `server/utils/recovery-session.ts`
- `server/utils/e2e-auth.ts` (Playwright-only when `E2E_AUTH_MOCK=true`)
- `server/api/auth/recovery/*`
