# Definition of Done — Qeezy

Every change merged to `main` must satisfy the criteria below before it is considered complete.

## Code quality

- [ ] TypeScript strict mode passes with no errors
- [ ] ESLint passes with no warnings or errors
- [ ] Prettier formatting is applied (`pnpm run format:check` passes)
- [ ] No dead code, unused exports, or orphaned files introduced
- [ ] Changes follow [naming conventions](docs/conventions/naming.md) and [ADR-001](docs/adr/001-frontend-structure.md)

## Architecture

- [ ] Pages remain thin — composition lives in `app/features/`
- [ ] UI components live in `app/components/ui/` and are reusable
- [ ] Feature components live in `app/features/<feature>/components/`
- [ ] Config, constants, types, and composables are used consistently (no duplicate sources of truth)
- [ ] Theme tokens come from `app/config/theme.ts` via Tailwind — no ad-hoc color values in components

## Accessibility

- [ ] Interactive elements are keyboard reachable
- [ ] Visible focus indicators on all focusable elements
- [ ] Semantic HTML and ARIA roles/labels where required
- [ ] Color contrast meets WCAG 2.1 AA for text and interactive states
- [ ] `prefers-reduced-motion` respected for animations

## Testing

- [ ] Unit tests added or updated for changed logic (`pnpm run test`)
- [ ] E2E tests added or updated for changed user flows (`pnpm run test:e2e`)
- [ ] All existing tests pass locally and in CI

## Build & deploy readiness

- [ ] Production build succeeds (`pnpm run build`)
- [ ] No secrets or credentials committed
- [ ] Environment variables documented in `.env.example`
- [ ] CI pipeline (lint, build, unit tests, E2E) passes on the PR

## Documentation

- [ ] `PROJECT_MEMORY.md` updated if architecture, stack, or conventions changed
- [ ] README updated if setup steps or scripts changed
- [ ] ADRs added or updated for significant architectural decisions

## Review

- [ ] Self-reviewed diff for correctness, security, and scope
- [ ] No new product functionality shipped outside the agreed sprint scope
