import { isDatabaseConfigured, pingDatabase } from '~/lib/db/prisma.client'
import { resolveHealthStatus } from '../utils/health'

export default defineEventHandler(async () => {
  return resolveHealthStatus({
    isConfigured: isDatabaseConfigured(),
    ping: pingDatabase,
  })
})
