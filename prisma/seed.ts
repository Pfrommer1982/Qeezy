import 'dotenv/config'

import {
  CustomerType,
  DeductionType,
  InspectionAreaType,
  InspectionStatus,
  IntendedWork,
  MeasurementMode,
  MeasurementUnit,
  MembershipRole,
  OnboardingStatus,
  Prisma,
  ProjectStatus,
  ProjectWorkType,
  SubstrateType,
  SurfaceCondition,
  SurfaceType,
  type PrismaClient,
} from '../app/generated/prisma/client'
import { createPrismaClient } from '../app/lib/db/create-prisma-client'
import { DEMO_DATA, DEMO_IDS } from './seed.constants'

function decimal(value: string): Prisma.Decimal {
  return new Prisma.Decimal(value)
}

const SEED_TIMESTAMP = new Date('2026-07-15T10:00:00.000Z')

function assertSeedAllowed(): void {
  if (process.env['NODE_ENV'] === 'production' && process.env['ALLOW_SEED'] !== 'true') {
    throw new Error(
      'Refusing to run seed in production. Set ALLOW_SEED=true only in controlled environments.',
    )
  }
}

export async function seedDemoData(prisma: PrismaClient): Promise<void> {
  await prisma.company.upsert({
    where: { id: DEMO_IDS.company },
    create: {
      id: DEMO_IDS.company,
      name: DEMO_DATA.company.name,
      slug: DEMO_DATA.company.slug,
      email: DEMO_DATA.company.email,
      phone: DEMO_DATA.company.phone,
      website: DEMO_DATA.company.website,
      street: DEMO_DATA.company.street,
      houseNumber: DEMO_DATA.company.houseNumber,
      postalCode: DEMO_DATA.company.postalCode,
      city: DEMO_DATA.company.city,
      country: DEMO_DATA.company.country,
      vatNumber: DEMO_DATA.company.vatNumber,
      chamberOfCommerceNumber: DEMO_DATA.company.chamberOfCommerceNumber,
      onboardingStatus: OnboardingStatus.COMPLETE,
    },
    update: {
      name: DEMO_DATA.company.name,
      slug: DEMO_DATA.company.slug,
      email: DEMO_DATA.company.email,
      phone: DEMO_DATA.company.phone,
      website: DEMO_DATA.company.website,
      street: DEMO_DATA.company.street,
      houseNumber: DEMO_DATA.company.houseNumber,
      postalCode: DEMO_DATA.company.postalCode,
      city: DEMO_DATA.company.city,
      country: DEMO_DATA.company.country,
      vatNumber: DEMO_DATA.company.vatNumber,
      chamberOfCommerceNumber: DEMO_DATA.company.chamberOfCommerceNumber,
      onboardingStatus: OnboardingStatus.COMPLETE,
    },
  })

  await prisma.user.upsert({
    where: { id: DEMO_IDS.user },
    create: {
      id: DEMO_IDS.user,
      email: DEMO_DATA.user.email,
      name: DEMO_DATA.user.name,
      authUserId: DEMO_DATA.user.authUserId,
    },
    update: {
      email: DEMO_DATA.user.email,
      name: DEMO_DATA.user.name,
      authUserId: DEMO_DATA.user.authUserId,
    },
  })

  await prisma.membership.upsert({
    where: { id: DEMO_IDS.membership },
    create: {
      id: DEMO_IDS.membership,
      companyId: DEMO_IDS.company,
      userId: DEMO_IDS.user,
      role: MembershipRole.OWNER,
    },
    update: {
      role: MembershipRole.OWNER,
    },
  })

  await prisma.customer.upsert({
    where: { id: DEMO_IDS.customerPrivate },
    create: {
      id: DEMO_IDS.customerPrivate,
      companyId: DEMO_IDS.company,
      type: CustomerType.PRIVATE,
      displayName: DEMO_DATA.customers.private.displayName,
      firstName: DEMO_DATA.customers.private.firstName,
      lastName: DEMO_DATA.customers.private.lastName,
      email: DEMO_DATA.customers.private.email,
      phone: DEMO_DATA.customers.private.phone,
      street: DEMO_DATA.customers.private.street,
      houseNumber: DEMO_DATA.customers.private.houseNumber,
      postalCode: DEMO_DATA.customers.private.postalCode,
      city: DEMO_DATA.customers.private.city,
      country: DEMO_DATA.customers.private.country,
    },
    update: {
      type: CustomerType.PRIVATE,
      displayName: DEMO_DATA.customers.private.displayName,
      firstName: DEMO_DATA.customers.private.firstName,
      lastName: DEMO_DATA.customers.private.lastName,
      email: DEMO_DATA.customers.private.email,
      phone: DEMO_DATA.customers.private.phone,
      street: DEMO_DATA.customers.private.street,
      houseNumber: DEMO_DATA.customers.private.houseNumber,
      postalCode: DEMO_DATA.customers.private.postalCode,
      city: DEMO_DATA.customers.private.city,
      country: DEMO_DATA.customers.private.country,
      archivedAt: null,
    },
  })

  await prisma.customer.upsert({
    where: { id: DEMO_IDS.customerBusiness },
    create: {
      id: DEMO_IDS.customerBusiness,
      companyId: DEMO_IDS.company,
      type: CustomerType.BUSINESS,
      displayName: DEMO_DATA.customers.business.displayName,
      companyName: DEMO_DATA.customers.business.companyName,
      email: DEMO_DATA.customers.business.email,
      phone: DEMO_DATA.customers.business.phone,
      street: DEMO_DATA.customers.business.street,
      houseNumber: DEMO_DATA.customers.business.houseNumber,
      postalCode: DEMO_DATA.customers.business.postalCode,
      city: DEMO_DATA.customers.business.city,
      country: DEMO_DATA.customers.business.country,
    },
    update: {
      type: CustomerType.BUSINESS,
      displayName: DEMO_DATA.customers.business.displayName,
      companyName: DEMO_DATA.customers.business.companyName,
      email: DEMO_DATA.customers.business.email,
      phone: DEMO_DATA.customers.business.phone,
      street: DEMO_DATA.customers.business.street,
      houseNumber: DEMO_DATA.customers.business.houseNumber,
      postalCode: DEMO_DATA.customers.business.postalCode,
      city: DEMO_DATA.customers.business.city,
      country: DEMO_DATA.customers.business.country,
      archivedAt: null,
    },
  })

  await prisma.customer.upsert({
    where: { id: DEMO_IDS.customerArchived },
    create: {
      id: DEMO_IDS.customerArchived,
      companyId: DEMO_IDS.company,
      type: CustomerType.PRIVATE,
      displayName: DEMO_DATA.customers.archived.displayName,
      firstName: DEMO_DATA.customers.archived.firstName,
      lastName: DEMO_DATA.customers.archived.lastName,
      email: DEMO_DATA.customers.archived.email,
      phone: DEMO_DATA.customers.archived.phone,
      city: DEMO_DATA.customers.archived.city,
      country: DEMO_DATA.customers.archived.country,
      archivedAt: new Date('2026-01-15T00:00:00.000Z'),
    },
    update: {
      type: CustomerType.PRIVATE,
      displayName: DEMO_DATA.customers.archived.displayName,
      firstName: DEMO_DATA.customers.archived.firstName,
      lastName: DEMO_DATA.customers.archived.lastName,
      email: DEMO_DATA.customers.archived.email,
      phone: DEMO_DATA.customers.archived.phone,
      city: DEMO_DATA.customers.archived.city,
      country: DEMO_DATA.customers.archived.country,
      archivedAt: new Date('2026-01-15T00:00:00.000Z'),
    },
  })

  await prisma.projectReferenceCounter.upsert({
    where: {
      companyId_year: {
        companyId: DEMO_IDS.company,
        year: 2026,
      },
    },
    create: {
      companyId: DEMO_IDS.company,
      year: 2026,
      lastValue: 3,
    },
    update: {
      lastValue: 3,
    },
  })

  await prisma.project.upsert({
    where: { id: DEMO_IDS.projectDraft },
    create: {
      id: DEMO_IDS.projectDraft,
      companyId: DEMO_IDS.company,
      customerId: DEMO_IDS.customerPrivate,
      reference: DEMO_DATA.projects.draft.reference,
      title: DEMO_DATA.projects.draft.title,
      description: DEMO_DATA.projects.draft.description,
      workType: ProjectWorkType.EXTERIOR,
      status: ProjectStatus.DRAFT,
      siteStreet: DEMO_DATA.projects.draft.siteStreet,
      siteHouseNumber: DEMO_DATA.projects.draft.siteHouseNumber,
      sitePostalCode: DEMO_DATA.projects.draft.sitePostalCode,
      siteCity: DEMO_DATA.projects.draft.siteCity,
      siteCountry: 'NL',
    },
    update: {
      reference: DEMO_DATA.projects.draft.reference,
      title: DEMO_DATA.projects.draft.title,
      description: DEMO_DATA.projects.draft.description,
      customerId: DEMO_IDS.customerPrivate,
      workType: ProjectWorkType.EXTERIOR,
      status: ProjectStatus.DRAFT,
      siteStreet: DEMO_DATA.projects.draft.siteStreet,
      siteHouseNumber: DEMO_DATA.projects.draft.siteHouseNumber,
      sitePostalCode: DEMO_DATA.projects.draft.sitePostalCode,
      siteCity: DEMO_DATA.projects.draft.siteCity,
      archivedAt: null,
    },
  })

  await prisma.project.upsert({
    where: { id: DEMO_IDS.projectQuoted },
    create: {
      id: DEMO_IDS.projectQuoted,
      companyId: DEMO_IDS.company,
      customerId: DEMO_IDS.customerBusiness,
      reference: DEMO_DATA.projects.quoted.reference,
      title: DEMO_DATA.projects.quoted.title,
      description: DEMO_DATA.projects.quoted.description,
      workType: ProjectWorkType.INTERIOR,
      status: ProjectStatus.QUOTED,
      siteStreet: DEMO_DATA.projects.quoted.siteStreet,
      siteHouseNumber: DEMO_DATA.projects.quoted.siteHouseNumber,
      sitePostalCode: DEMO_DATA.projects.quoted.sitePostalCode,
      siteCity: DEMO_DATA.projects.quoted.siteCity,
      siteCountry: 'NL',
    },
    update: {
      reference: DEMO_DATA.projects.quoted.reference,
      title: DEMO_DATA.projects.quoted.title,
      description: DEMO_DATA.projects.quoted.description,
      customerId: DEMO_IDS.customerBusiness,
      workType: ProjectWorkType.INTERIOR,
      status: ProjectStatus.QUOTED,
      archivedAt: null,
    },
  })

  await prisma.project.upsert({
    where: { id: DEMO_IDS.projectArchived },
    create: {
      id: DEMO_IDS.projectArchived,
      companyId: DEMO_IDS.company,
      customerId: DEMO_IDS.customerPrivate,
      reference: DEMO_DATA.projects.archived.reference,
      title: DEMO_DATA.projects.archived.title,
      description: DEMO_DATA.projects.archived.description,
      workType: ProjectWorkType.BOTH,
      status: ProjectStatus.CANCELLED,
      siteCity: DEMO_DATA.projects.archived.siteCity,
      siteCountry: 'NL',
      archivedAt: new Date('2026-02-01T00:00:00.000Z'),
    },
    update: {
      reference: DEMO_DATA.projects.archived.reference,
      title: DEMO_DATA.projects.archived.title,
      description: DEMO_DATA.projects.archived.description,
      customerId: DEMO_IDS.customerPrivate,
      workType: ProjectWorkType.BOTH,
      status: ProjectStatus.CANCELLED,
      siteCity: DEMO_DATA.projects.archived.siteCity,
      archivedAt: new Date('2026-02-01T00:00:00.000Z'),
    },
  })

  await seedDemoInspections(prisma)
}

async function seedDemoInspections(prisma: PrismaClient): Promise<void> {
  await prisma.inspection.upsert({
    where: { id: DEMO_IDS.inspectionDraft },
    create: {
      id: DEMO_IDS.inspectionDraft,
      companyId: DEMO_IDS.company,
      projectId: DEMO_IDS.projectDraft,
      title: DEMO_DATA.inspections.draft.title,
      status: InspectionStatus.DRAFT,
      version: 1,
      inspectionDate: new Date('2026-07-10'),
      inspectorName: DEMO_DATA.inspections.draft.inspectorName,
      generalNotes: DEMO_DATA.inspections.draft.generalNotes,
    },
    update: {
      projectId: DEMO_IDS.projectDraft,
      title: DEMO_DATA.inspections.draft.title,
      status: InspectionStatus.DRAFT,
      inspectionDate: new Date('2026-07-10'),
      inspectorName: DEMO_DATA.inspections.draft.inspectorName,
      generalNotes: DEMO_DATA.inspections.draft.generalNotes,
      archivedAt: null,
      readyAt: null,
    },
  })

  await prisma.inspectionArea.upsert({
    where: { id: DEMO_IDS.inspectionAreaDraft },
    create: {
      id: DEMO_IDS.inspectionAreaDraft,
      companyId: DEMO_IDS.company,
      inspectionId: DEMO_IDS.inspectionDraft,
      name: 'Woonkamer',
      areaType: InspectionAreaType.ROOM,
      floorLevel: 'BG',
      sequence: 1,
    },
    update: {
      name: 'Woonkamer',
      areaType: InspectionAreaType.ROOM,
      floorLevel: 'BG',
      sequence: 1,
    },
  })

  await prisma.inspectionSurface.upsert({
    where: { id: DEMO_IDS.inspectionWallSurface },
    create: {
      id: DEMO_IDS.inspectionWallSurface,
      companyId: DEMO_IDS.company,
      inspectionAreaId: DEMO_IDS.inspectionAreaDraft,
      name: 'Achtergevel',
      surfaceType: SurfaceType.WALL,
      substrateType: SubstrateType.PLASTER,
      condition: SurfaceCondition.FAIR,
      intendedWork: [IntendedWork.SAND, IntendedWork.PRIME, IntendedWork.APPLY_FINISH_COAT],
      measurementMode: MeasurementMode.RECTANGLE,
      width: decimal('4'),
      height: decimal('2.5'),
      count: 1,
      unit: MeasurementUnit.M2,
      grossQuantity: decimal('10'),
      deductionQuantity: decimal('1.89'),
      netQuantity: decimal('8.11'),
      sequence: 1,
    },
    update: {
      name: 'Achtergevel',
      surfaceType: SurfaceType.WALL,
      substrateType: SubstrateType.PLASTER,
      condition: SurfaceCondition.FAIR,
      intendedWork: [IntendedWork.SAND, IntendedWork.PRIME, IntendedWork.APPLY_FINISH_COAT],
      measurementMode: MeasurementMode.RECTANGLE,
      width: decimal('4'),
      height: decimal('2.5'),
      count: 1,
      unit: MeasurementUnit.M2,
      grossQuantity: decimal('10'),
      deductionQuantity: decimal('1.89'),
      netQuantity: decimal('8.11'),
      sequence: 1,
    },
  })

  await prisma.surfaceDeduction.upsert({
    where: { id: DEMO_IDS.inspectionDoorDeduction },
    create: {
      id: DEMO_IDS.inspectionDoorDeduction,
      companyId: DEMO_IDS.company,
      inspectionSurfaceId: DEMO_IDS.inspectionWallSurface,
      label: 'Deur',
      deductionType: DeductionType.DOOR,
      width: decimal('0.9'),
      height: decimal('2.1'),
      count: 1,
      quantity: decimal('1.89'),
      sequence: 1,
    },
    update: {
      label: 'Deur',
      deductionType: DeductionType.DOOR,
      width: decimal('0.9'),
      height: decimal('2.1'),
      count: 1,
      quantity: decimal('1.89'),
      sequence: 1,
    },
  })

  await prisma.inspectionSurface.upsert({
    where: { id: DEMO_IDS.inspectionCeilingSurface },
    create: {
      id: DEMO_IDS.inspectionCeilingSurface,
      companyId: DEMO_IDS.company,
      inspectionAreaId: DEMO_IDS.inspectionAreaDraft,
      name: 'Plafond',
      surfaceType: SurfaceType.CEILING,
      substrateType: SubstrateType.PLASTERBOARD,
      condition: SurfaceCondition.GOOD,
      intendedWork: [IntendedWork.CLEAN, IntendedWork.APPLY_FINISH_COAT],
      measurementMode: MeasurementMode.RECTANGLE,
      width: decimal('4'),
      height: decimal('3'),
      count: 1,
      unit: MeasurementUnit.M2,
      grossQuantity: decimal('12'),
      deductionQuantity: decimal('0'),
      netQuantity: decimal('12'),
      sequence: 2,
    },
    update: {
      name: 'Plafond',
      surfaceType: SurfaceType.CEILING,
      substrateType: SubstrateType.PLASTERBOARD,
      condition: SurfaceCondition.GOOD,
      intendedWork: [IntendedWork.CLEAN, IntendedWork.APPLY_FINISH_COAT],
      measurementMode: MeasurementMode.RECTANGLE,
      width: decimal('4'),
      height: decimal('3'),
      count: 1,
      unit: MeasurementUnit.M2,
      grossQuantity: decimal('12'),
      deductionQuantity: decimal('0'),
      netQuantity: decimal('12'),
      sequence: 2,
    },
  })

  await prisma.inspection.upsert({
    where: { id: DEMO_IDS.inspectionReady },
    create: {
      id: DEMO_IDS.inspectionReady,
      companyId: DEMO_IDS.company,
      projectId: DEMO_IDS.projectQuoted,
      title: DEMO_DATA.inspections.ready.title,
      status: InspectionStatus.READY,
      version: 2,
      inspectionDate: new Date('2026-07-12'),
      inspectorName: DEMO_DATA.inspections.ready.inspectorName,
      generalNotes: DEMO_DATA.inspections.ready.generalNotes,
      accessNotes: DEMO_DATA.inspections.ready.accessNotes,
      customerPresent: true,
      readyAt: SEED_TIMESTAMP,
    },
    update: {
      projectId: DEMO_IDS.projectQuoted,
      title: DEMO_DATA.inspections.ready.title,
      status: InspectionStatus.READY,
      inspectionDate: new Date('2026-07-12'),
      inspectorName: DEMO_DATA.inspections.ready.inspectorName,
      generalNotes: DEMO_DATA.inspections.ready.generalNotes,
      accessNotes: DEMO_DATA.inspections.ready.accessNotes,
      customerPresent: true,
      archivedAt: null,
      readyAt: SEED_TIMESTAMP,
    },
  })

  await prisma.inspectionArea.upsert({
    where: { id: DEMO_IDS.inspectionAreaReady },
    create: {
      id: DEMO_IDS.inspectionAreaReady,
      companyId: DEMO_IDS.company,
      inspectionId: DEMO_IDS.inspectionReady,
      name: 'Kantoorruimte',
      areaType: InspectionAreaType.ROOM,
      floorLevel: '1',
      sequence: 1,
      notes: 'Hoofdruimte kantoor',
    },
    update: {
      name: 'Kantoorruimte',
      areaType: InspectionAreaType.ROOM,
      floorLevel: '1',
      sequence: 1,
      notes: 'Hoofdruimte kantoor',
    },
  })

  await prisma.inspectionSurface.upsert({
    where: { id: DEMO_IDS.inspectionReadyWallSurface },
    create: {
      id: DEMO_IDS.inspectionReadyWallSurface,
      companyId: DEMO_IDS.company,
      inspectionAreaId: DEMO_IDS.inspectionAreaReady,
      name: 'Binnenwand',
      surfaceType: SurfaceType.WALL,
      substrateType: SubstrateType.PLASTER,
      condition: SurfaceCondition.GOOD,
      intendedWork: [
        IntendedWork.CLEAN,
        IntendedWork.PRIME,
        IntendedWork.APPLY_BASE_COAT,
        IntendedWork.APPLY_FINISH_COAT,
      ],
      measurementMode: MeasurementMode.RECTANGLE,
      width: decimal('6'),
      height: decimal('2.6'),
      count: 1,
      unit: MeasurementUnit.M2,
      grossQuantity: decimal('15.6'),
      deductionQuantity: decimal('0'),
      netQuantity: decimal('15.6'),
      sequence: 1,
    },
    update: {
      name: 'Binnenwand',
      surfaceType: SurfaceType.WALL,
      substrateType: SubstrateType.PLASTER,
      condition: SurfaceCondition.GOOD,
      intendedWork: [
        IntendedWork.CLEAN,
        IntendedWork.PRIME,
        IntendedWork.APPLY_BASE_COAT,
        IntendedWork.APPLY_FINISH_COAT,
      ],
      measurementMode: MeasurementMode.RECTANGLE,
      width: decimal('6'),
      height: decimal('2.6'),
      count: 1,
      unit: MeasurementUnit.M2,
      grossQuantity: decimal('15.6'),
      deductionQuantity: decimal('0'),
      netQuantity: decimal('15.6'),
      sequence: 1,
    },
  })

  await prisma.inspectionSurface.upsert({
    where: { id: DEMO_IDS.inspectionReadyCeilingSurface },
    create: {
      id: DEMO_IDS.inspectionReadyCeilingSurface,
      companyId: DEMO_IDS.company,
      inspectionAreaId: DEMO_IDS.inspectionAreaReady,
      name: 'Plafond',
      surfaceType: SurfaceType.CEILING,
      substrateType: SubstrateType.PLASTERBOARD,
      condition: SurfaceCondition.FAIR,
      intendedWork: [IntendedWork.REPAIR, IntendedWork.PRIME, IntendedWork.APPLY_FINISH_COAT],
      measurementMode: MeasurementMode.RECTANGLE,
      width: decimal('6'),
      height: decimal('4'),
      count: 1,
      unit: MeasurementUnit.M2,
      grossQuantity: decimal('24'),
      deductionQuantity: decimal('0'),
      netQuantity: decimal('24'),
      sequence: 2,
    },
    update: {
      name: 'Plafond',
      surfaceType: SurfaceType.CEILING,
      substrateType: SubstrateType.PLASTERBOARD,
      condition: SurfaceCondition.FAIR,
      intendedWork: [IntendedWork.REPAIR, IntendedWork.PRIME, IntendedWork.APPLY_FINISH_COAT],
      measurementMode: MeasurementMode.RECTANGLE,
      width: decimal('6'),
      height: decimal('4'),
      count: 1,
      unit: MeasurementUnit.M2,
      grossQuantity: decimal('24'),
      deductionQuantity: decimal('0'),
      netQuantity: decimal('24'),
      sequence: 2,
    },
  })
}

async function main(): Promise<void> {
  assertSeedAllowed()

  const prisma = createPrismaClient()
  try {
    await seedDemoData(prisma)
    console.info('Development seed completed successfully.')
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error: unknown) => {
  console.error('Seed failed:', error)
  process.exit(1)
})
