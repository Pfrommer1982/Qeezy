import { afterEach, describe, expect, it } from 'vitest'
import {
  createPrismaClient,
  isDatabaseConfigured,
} from '../../../../app/lib/db/create-prisma-client'

const originalDatabaseUrl = process.env['DATABASE_URL']

afterEach(() => {
  if (originalDatabaseUrl === undefined) {
    delete process.env['DATABASE_URL']
  } else {
    process.env['DATABASE_URL'] = originalDatabaseUrl
  }
})

describe('isDatabaseConfigured', () => {
  it('returns false when DATABASE_URL is missing', () => {
    delete process.env['DATABASE_URL']
    expect(isDatabaseConfigured()).toBe(false)
  })

  it('returns false when DATABASE_URL is empty', () => {
    process.env['DATABASE_URL'] = '   '
    expect(isDatabaseConfigured()).toBe(false)
  })

  it('returns true when DATABASE_URL is set', () => {
    process.env['DATABASE_URL'] =
      'postgresql://postgres:secret@db.example.supabase.co:5432/postgres'
    expect(isDatabaseConfigured()).toBe(true)
  })
})

describe('createPrismaClient', () => {
  it('throws when DATABASE_URL is missing', () => {
    delete process.env['DATABASE_URL']
    expect(() => createPrismaClient()).toThrow(/DATABASE_URL is not set/)
  })
})
