import 'dotenv/config'
import { defineConfig } from 'prisma/config'

/**
 * Prisma generate validates the schema without connecting.
 * A placeholder URL allows CI/local generate when DATABASE_URL is unset.
 */
const GENERATE_PLACEHOLDER_URL =
  'postgresql://postgres:unused@127.0.0.1:5432/postgres?schema=public'

function getDatasourceUrl(): string {
  const url = process.env['DATABASE_URL']?.trim()
  if (url) {
    return url
  }

  if (process.argv.includes('generate')) {
    return GENERATE_PLACEHOLDER_URL
  }

  return ''
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: getDatasourceUrl(),
  },
})
