/* eslint-disable no-unused-vars -- Port method signatures document parameter intent */
import type { Project as PrismaProject } from '~/generated/prisma/client'
import type {
  CreateProjectInput,
  Project,
  ProjectListItem,
  ProjectListQuery,
  ProjectListResult,
  ProjectStatus,
  ProjectWorkType,
  UpdateProjectInput,
} from '~/types/project'

export interface ProjectPort {
  listForCompany(companyId: string, query: ProjectListQuery): Promise<ProjectListResult>
  listForCustomerForCompany(
    companyId: string,
    customerId: string,
    query: ProjectListQuery,
  ): Promise<ProjectListResult>
  findByIdForCompany(companyId: string, projectId: string): Promise<ProjectListItem | null>
  createForCompany(
    companyId: string,
    input: CreateProjectInput & { reference: string },
  ): Promise<ProjectListItem>
  updateForCompany(
    companyId: string,
    projectId: string,
    input: UpdateProjectInput,
  ): Promise<ProjectListItem | null>
  transitionStatusForCompany(
    companyId: string,
    projectId: string,
    status: ProjectStatus,
  ): Promise<ProjectListItem | null>
  archiveForCompany(companyId: string, projectId: string): Promise<ProjectListItem | null>
  restoreForCompany(companyId: string, projectId: string): Promise<ProjectListItem | null>
  allocateReferenceForCompany(companyId: string, year: number): Promise<string>
}

export function mapPrismaProject(
  record: PrismaProject & { customer?: { displayName: string } },
): ProjectListItem {
  return {
    id: record.id,
    companyId: record.companyId,
    customerId: record.customerId,
    reference: record.reference,
    title: record.title,
    description: record.description,
    status: record.status as ProjectStatus,
    workType: (record.workType as ProjectWorkType | null) ?? null,
    siteStreet: record.siteStreet,
    siteHouseNumber: record.siteHouseNumber,
    siteHouseNumberAddition: record.siteHouseNumberAddition,
    sitePostalCode: record.sitePostalCode,
    siteCity: record.siteCity,
    siteCountry: record.siteCountry,
    contactName: record.contactName,
    contactEmail: record.contactEmail,
    contactPhone: record.contactPhone,
    desiredStartDate: record.desiredStartDate,
    desiredCompletionDate: record.desiredCompletionDate,
    internalNotes: record.internalNotes,
    archivedAt: record.archivedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    customerDisplayName: record.customer?.displayName ?? '',
  }
}

export function toProject(record: ProjectListItem): Project {
  const { customerDisplayName, ...project } = record
  void customerDisplayName
  return project
}
