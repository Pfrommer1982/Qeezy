# External Adapter Layer

Wrappers and adapters around external systems. Each subdirectory maps to one integration domain.

| Directory  | Purpose                       | Sprint |
| ---------- | ----------------------------- | ------ |
| `db/`      | Prisma client factory + singleton ( `@prisma/adapter-pg` ) | 2      |
| `vision/`  | Image analysis / vision APIs  | 2+     |
| `ocr/`     | Optical character recognition | 2+     |
| `pdf/`     | PDF generation and parsing    | 2+     |
| `storage/` | Object storage (e.g. R2, S3)  | 2+     |

## Rules

- Adapters translate external API shapes only — no business rules
- Called exclusively by `app/services/`
- Each integration is isolated; no generic `ai/` folder
