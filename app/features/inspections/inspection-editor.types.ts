/* eslint-disable no-unused-vars -- handler signatures document parameter intent */
import type {
  CreateInspectionAreaInput,
  CreateInspectionSurfaceInput,
  CreateSurfaceDeductionInput,
  UpdateInspectionAreaInput,
  UpdateInspectionInput,
  UpdateInspectionSurfaceInput,
  UpdateSurfaceDeductionInput,
} from '~/types/inspection'
import type { AttachmentResponse } from '~/types/attachment'

export interface InspectionEditorHandlers {
  saveMetadata: (input: UpdateInspectionInput) => Promise<void>
  markReady: () => Promise<void>
  reopen: () => Promise<void>
  archive: () => Promise<void>
  restore: () => Promise<void>
  addArea: (input: CreateInspectionAreaInput) => Promise<void>
  updateArea: (areaId: string, input: UpdateInspectionAreaInput) => Promise<void>
  deleteArea: (areaId: string) => Promise<void>
  addSurface: (areaId: string, input: CreateInspectionSurfaceInput) => Promise<void>
  updateSurface: (
    areaId: string,
    surfaceId: string,
    input: UpdateInspectionSurfaceInput,
  ) => Promise<void>
  deleteSurface: (areaId: string, surfaceId: string) => Promise<void>
  addDeduction: (
    areaId: string,
    surfaceId: string,
    input: CreateSurfaceDeductionInput,
  ) => Promise<void>
  updateDeduction: (
    areaId: string,
    surfaceId: string,
    deductionId: string,
    input: UpdateSurfaceDeductionInput,
  ) => Promise<void>
  deleteDeduction: (areaId: string, surfaceId: string, deductionId: string) => Promise<void>
}

export interface InspectionAttachmentContext {
  attachments: AttachmentResponse[]
  uploading: boolean
  canCreate: boolean
  canUpdate: boolean
  canArchive: boolean
  canRestore: boolean
  upload: (
    file: File,
    owner: { inspectionAreaId?: string | null; inspectionSurfaceId?: string | null },
  ) => Promise<void>
  updateCaption: (attachmentId: string, caption: string) => Promise<void>
  archive: (attachmentId: string) => Promise<void>
  restore: (attachmentId: string) => Promise<void>
  preview: (attachment: AttachmentResponse) => Promise<void>
  forOwner: (owner: {
    inspectionAreaId?: string | null
    inspectionSurfaceId?: string | null
  }) => AttachmentResponse[]
}
