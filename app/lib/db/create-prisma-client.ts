import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../generated/prisma/client'

export function isDatabaseConfigured(): boolean {
  const url = process.env['DATABASE_URL']?.trim()
  return Boolean(url)
}

function requireDatabaseUrl(): string {
  const url = process.env['DATABASE_URL']?.trim()
  if (!url) {
    throw new Error(
      'DATABASE_URL is not set. Add your Supabase connection URI to .env — see docs/infrastructure/SUPABASE_SETUP.md',
    )
  }
  return url
}

/**
 * Creates a Prisma 7 client with the official PostgreSQL driver adapter.
 * Used by the server singleton and by prisma/seed.ts.
 */
export function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({ connectionString: requireDatabaseUrl() })
  return new PrismaClient({ adapter })
}

export type { PrismaClient }
