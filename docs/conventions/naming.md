# Naming Conventions

Version: 1.0  
Last Updated: 2026-07-29

---

## Vue Components

| Rule                                                | Example                           |
| --------------------------------------------------- | --------------------------------- |
| PascalCase file names                               | `Button.vue`, `DashboardPage.vue` |
| Multi-word names always                             | `AppSidebar.vue`                  |
| UI primitives in `components/ui/`                   | `Button.vue`, `EmptyState.vue`    |
| Feature components in `features/<name>/components/` | `DashboardStats.vue`              |
| Layout files match layout name                      | `default.vue`, `minimal.vue`      |
| Page files match route                              | `login.vue`, `dashboard.vue`      |

---

## Composables

| Rule                                              | Example                           |
| ------------------------------------------------- | --------------------------------- |
| camelCase with `use` prefix                       | `useNavigation.ts`                |
| Export name matches file                          | `export function useNavigation()` |
| App-wide → `app/composables/`                     | `useNavigation.ts`                |
| Feature-specific → `features/<name>/composables/` | (Sprint 2+) `useAuthSession.ts`   |

---

## Services

| Rule                                                   | Example                                    |
| ------------------------------------------------------ | ------------------------------------------ |
| PascalCase with `Service` suffix                       | `QuoteService.ts`, `CalculationService.ts` |
| Located in `app/services/` or `app/services/<domain>/` | `services/quote/QuoteService.ts`           |
| No Vue imports                                         | Pure TypeScript                            |
| One service per domain concern                         | `PdfService.ts` not `HelperService.ts`     |

---

## Lib Adapters

| Rule                                     | Example                                   |
| ---------------------------------------- | ----------------------------------------- |
| kebab-case directory per external system | `lib/vision/`, `lib/pdf/`                 |
| Adapter files describe the integration   | `VisionAdapter.ts`, `R2StorageAdapter.ts` |
| Never put business logic in lib          | Adapters translate API shapes only        |

---

## Utilities

| Rule                       | Example                  |
| -------------------------- | ------------------------ |
| camelCase, no `use` prefix | `cn.ts`                  |
| Pure functions only        | No Vue, no external SDKs |
| One concern per file       | `cn.ts` not `helpers.ts` |

---

## TypeScript Types

| Rule                               | Example                                 |
| ---------------------------------- | --------------------------------------- |
| PascalCase                         | `NavItem`, `UiVariant`                  |
| Domain files in `app/types/`       | `ui.ts`, `navigation.ts`                |
| Suffix `Props` for component props | `ButtonProps`                           |
| No `I` prefix on interfaces        | `NavItem` not `INavItem`                |
| No catch-all barrel file           | No `types/index.ts`                     |
| Feature types in feature folder    | `features/dashboard/types/dashboard.ts` |

---

## Constants

| Rule                        | Example                                |
| --------------------------- | -------------------------------------- |
| UPPER_SNAKE_CASE            | `MAX_UPLOAD_FILES`, `DEFAULT_LANGUAGE` |
| Located in `app/constants/` | `locale.ts`                            |
| Not configuration           | Constants are immutable rules          |

---

## Configuration

| Rule                                 | Example                                |
| ------------------------------------ | -------------------------------------- |
| camelCase exports in `app/config/`   | `navigation.ts`, `theme.ts`            |
| Named exports                        | `export const navigationItems = [...]` |
| Never hidden in composables or utils | Single visible location                |

---

## Feature Folders

| Rule                              | Example                                 |
| --------------------------------- | --------------------------------------- |
| kebab-case                        | `dashboard/`, (future) `customers/`     |
| Standard structure                | `components/`, `types/`, `composables/` |
| No cross-feature internal imports | Use `ui/` or shared `types/`            |
| Sprint 1: `dashboard/` only       | No `auth/` until Sprint 2               |
