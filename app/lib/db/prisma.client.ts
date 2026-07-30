import { createPrismaClient, isDatabaseConfigured } from './create-prisma-client'
import type { PrismaClient } from './create-prisma-client'

const globalForPrisma = globalThis as typeof globalThis & {
  __qeezyPrisma?: PrismaClient
}

/**
 * Server-side Prisma client singleton.
 * Import only from Nitro server code — never from Vue components or composables.
 */
export function getPrismaClient(): PrismaClient {
  if (globalForPrisma.__qeezyPrisma) {
    return globalForPrisma.__qeezyPrisma
  }

  const client = createPrismaClient()
  globalForPrisma.__qeezyPrisma = client
  return client
}

export { isDatabaseConfigured, createPrismaClient }

export async function pingDatabase(): Promise<boolean> {
  if (!isDatabaseConfigured()) {
    return false
  }

  const prisma = getPrismaClient()
  await prisma.$queryRaw`SELECT 1`
  return true
}
