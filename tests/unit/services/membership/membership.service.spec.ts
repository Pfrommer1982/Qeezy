import { describe, expect, it, vi } from 'vitest'
import { TenantError } from '../../../../app/lib/tenant/tenant.errors'
import { MembershipService } from '../../../../app/services/membership/membership.service'
import type {
  MembershipRepository,
  UserRepository,
} from '../../../../app/services/membership/membership.repository'
import { createTenantContext } from '../../../../app/types/tenant'

describe('MembershipService', () => {
  it('syncs auth users to app users on first login', async () => {
    const userRepository = {
      findByAuthUserId: vi.fn().mockResolvedValue(null),
      findByEmail: vi.fn().mockResolvedValue(null),
      createUser: vi.fn().mockResolvedValue({
        id: 'user-1',
        email: 'owner@example.com',
        name: null,
        authUserId: 'auth-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      linkAuthUserId: vi.fn(),
      findById: vi.fn(),
    } as unknown as UserRepository

    const membershipRepository = {
      listByUserId: vi.fn().mockResolvedValue([]),
      findByUserAndCompany: vi.fn(),
    } as unknown as MembershipRepository

    const service = new MembershipService(userRepository, membershipRepository)
    const appUser = await service.ensureAppUser({
      id: 'auth-1',
      email: 'owner@example.com',
      emailConfirmed: true,
    })

    expect(appUser.id).toBe('user-1')
    expect(userRepository.createUser).toHaveBeenCalledWith({
      email: 'owner@example.com',
      name: null,
      authUserId: 'auth-1',
    })
  })

  it('resolves tenant context for a single membership', async () => {
    const userRepository = {
      findByAuthUserId: vi.fn().mockResolvedValue({
        id: 'user-1',
        email: 'owner@example.com',
        name: null,
        authUserId: 'auth-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      findByEmail: vi.fn(),
      createUser: vi.fn(),
      linkAuthUserId: vi.fn(),
      findById: vi.fn(),
    } as unknown as UserRepository

    const membershipRepository = {
      listByUserId: vi.fn().mockResolvedValue([
        {
          id: 'membership-1',
          companyId: 'company-1',
          userId: 'user-1',
          role: 'OWNER',
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
        },
      ]),
      findByUserAndCompany: vi.fn(),
    } as unknown as MembershipRepository

    const service = new MembershipService(userRepository, membershipRepository)
    const tenant = await service.resolveTenantContext({
      id: 'auth-1',
      email: 'owner@example.com',
      emailConfirmed: true,
    })

    expect(tenant).toEqual(
      createTenantContext({
        authUserId: 'auth-1',
        userId: 'user-1',
        companyId: 'company-1',
        membershipId: 'membership-1',
        role: 'OWNER',
      }),
    )
  })

  it('returns null when membership is missing', async () => {
    const userRepository = {
      findByAuthUserId: vi.fn().mockResolvedValue({
        id: 'user-1',
        email: 'owner@example.com',
        name: null,
        authUserId: 'auth-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      findByEmail: vi.fn(),
      createUser: vi.fn(),
      linkAuthUserId: vi.fn(),
      findById: vi.fn(),
    } as unknown as UserRepository

    const membershipRepository = {
      listByUserId: vi.fn().mockResolvedValue([]),
      findByUserAndCompany: vi.fn(),
    } as unknown as MembershipRepository

    const service = new MembershipService(userRepository, membershipRepository)
    const tenant = await service.resolveTenantContext({
      id: 'auth-1',
      email: 'owner@example.com',
      emailConfirmed: true,
    })

    expect(tenant).toBeNull()
  })

  it('fails closed when multiple memberships exist without active company selection', async () => {
    const userRepository = {
      findByAuthUserId: vi.fn().mockResolvedValue({
        id: 'user-1',
        email: 'owner@example.com',
        name: null,
        authUserId: 'auth-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      findByEmail: vi.fn(),
      createUser: vi.fn(),
      linkAuthUserId: vi.fn(),
      findById: vi.fn(),
    } as unknown as UserRepository

    const membershipRepository = {
      listByUserId: vi.fn().mockResolvedValue([
        {
          id: 'membership-1',
          companyId: 'company-1',
          userId: 'user-1',
          role: 'OWNER',
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
        },
        {
          id: 'membership-2',
          companyId: 'company-2',
          userId: 'user-1',
          role: 'ADMIN',
          createdAt: new Date('2026-02-01T00:00:00.000Z'),
        },
      ]),
      findByUserAndCompany: vi.fn(),
    } as unknown as MembershipRepository

    const service = new MembershipService(userRepository, membershipRepository)

    await expect(
      service.resolveTenantContext({
        id: 'auth-1',
        email: 'owner@example.com',
        emailConfirmed: true,
      }),
    ).rejects.toMatchObject({ code: 'TENANT_AMBIGUOUS_MEMBERSHIP' })
  })

  it('rejects unsupported membership roles when building tenant context', async () => {
    expect(() =>
      createTenantContext({
        authUserId: 'auth-1',
        userId: 'user-1',
        companyId: 'company-1',
        membershipId: 'membership-1',
        role: 'SUPERADMIN',
      }),
    ).toThrow(TenantError)
  })
})
