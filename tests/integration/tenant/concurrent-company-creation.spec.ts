import { describe, expect, it, vi } from 'vitest'
import { CompanyError } from '../../../app/lib/company/company.errors'
import { PrismaCompanyAdapter } from '../../../app/lib/company/prisma.company.adapter'

describe('concurrent initial company creation', () => {
  it('uses a transaction-scoped advisory lock before checking membership', async () => {
    const executeRaw = vi.fn().mockResolvedValue(undefined)
    const findFirst = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'membership-existing' })
    const createCompany = vi.fn().mockResolvedValue({
      id: 'company-1',
      name: 'Demo BV',
      slug: 'demo-bv',
      email: 'owner@example.com',
      phone: null,
      website: null,
      street: null,
      houseNumber: null,
      postalCode: null,
      city: null,
      country: 'NL',
      vatNumber: null,
      chamberOfCommerceNumber: null,
      logoUrl: null,
      onboardingStatus: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    const createMembership = vi.fn().mockResolvedValue({})

    const prisma = {
      $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) =>
        callback({
          $executeRaw: executeRaw,
          membership: { findFirst, create: createMembership },
          company: { create: createCompany },
        }),
      ),
    }

    const adapter = new PrismaCompanyAdapter(prisma as never)

    await adapter.createCompanyWithOwner({
      name: 'Demo BV',
      slug: 'demo-bv',
      email: 'owner@example.com',
      country: 'NL',
      userId: 'user-1',
    })

    expect(executeRaw).toHaveBeenCalledTimes(1)
    expect(findFirst).toHaveBeenCalledWith({ where: { userId: 'user-1' } })
    expect(createCompany).toHaveBeenCalledTimes(1)
    expect(createMembership).toHaveBeenCalledTimes(1)
  })

  it('rejects duplicate initial company creation when membership already exists', async () => {
    const prisma = {
      $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) =>
        callback({
          $executeRaw: vi.fn().mockResolvedValue(undefined),
          membership: {
            findFirst: vi.fn().mockResolvedValue({ id: 'membership-1' }),
            create: vi.fn(),
          },
          company: { create: vi.fn() },
        }),
      ),
    }

    const adapter = new PrismaCompanyAdapter(prisma as never)

    await expect(
      adapter.createCompanyWithOwner({
        name: 'Demo BV',
        slug: 'demo-bv',
        email: 'owner@example.com',
        country: 'NL',
        userId: 'user-1',
      }),
    ).rejects.toMatchObject({ code: 'COMPANY_ALREADY_EXISTS' })
  })

  it('maps unique constraint violations to duplicate company errors', async () => {
    const prisma = {
      $transaction: vi.fn(async () => {
        throw { code: 'P2002' }
      }),
    }

    const adapter = new PrismaCompanyAdapter(prisma as never)

    await expect(
      adapter.createCompanyWithOwner({
        name: 'Demo BV',
        slug: 'demo-bv',
        email: 'owner@example.com',
        country: 'NL',
        userId: 'user-1',
      }),
    ).rejects.toBeInstanceOf(CompanyError)
  })
})
