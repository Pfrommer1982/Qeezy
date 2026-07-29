# Qeezy

Slimme software waarmee vakbedrijven sneller, eenvoudiger en betrouwbaarder calculaties en offertes kunnen maken.

## Project Status

**Sprint 1.5 — Hardening** (complete)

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

Requires **Node.js 22+** (see `.nvmrc`).

```bash
cp .env.example .env
pnpm install
pnpm dev
```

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
