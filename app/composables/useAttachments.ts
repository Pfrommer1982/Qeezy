import type {
  AttachmentListQuery,
  AttachmentResponse,
  AttachmentSignedUrlResponse,
  AttachmentUploadResponse,
  CompleteAttachmentUploadInput,
  CreateAttachmentUploadInput,
  UpdateAttachmentInput,
} from '~/types/attachment'

function extractAttachmentErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: { error?: { message?: string } } }).data
    if (data?.error?.message) {
      return data.error.message
    }
  }
  return 'Attachment operation failed.'
}

export function useAttachments(inspectionId: MaybeRef<string>) {
  const id = computed(() => unref(inspectionId))
  const requestFetch = useRequestFetch()

  const attachments = ref<AttachmentResponse[]>([])
  const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const error = ref<string | null>(null)
  const uploading = ref(false)

  async function fetchAttachments(query: AttachmentListQuery = {}): Promise<AttachmentResponse[]> {
    if (!id.value) {
      return []
    }

    status.value = 'loading'
    error.value = null

    try {
      const params = new URLSearchParams()
      if (query.archived) params.set('archived', query.archived)
      if (query.ownerType) params.set('ownerType', query.ownerType)
      if (query.inspectionAreaId) params.set('inspectionAreaId', query.inspectionAreaId)
      if (query.inspectionSurfaceId) params.set('inspectionSurfaceId', query.inspectionSurfaceId)

      const suffix = params.toString() ? `?${params.toString()}` : ''
      const response = await requestFetch<AttachmentResponse[]>(
        `/api/inspections/${id.value}/attachments${suffix}`,
      )
      attachments.value = response
      status.value = 'ready'
      return response
    } catch (fetchError) {
      status.value = 'error'
      error.value = extractAttachmentErrorMessage(fetchError)
      attachments.value = []
      throw fetchError
    }
  }

  async function uploadFile(
    file: File,
    options: {
      inspectionAreaId?: string | null
      inspectionSurfaceId?: string | null
      caption?: string | null
    } = {},
  ): Promise<AttachmentResponse> {
    if (!id.value) {
      throw new Error('Inspection not loaded')
    }

    uploading.value = true
    error.value = null

    try {
      const input: CreateAttachmentUploadInput = {
        originalFilename: file.name,
        mimeType: file.type || 'application/octet-stream',
        fileSize: file.size,
        inspectionAreaId: options.inspectionAreaId ?? null,
        inspectionSurfaceId: options.inspectionSurfaceId ?? null,
        caption: options.caption ?? null,
      }

      const createResponse = await requestFetch<AttachmentUploadResponse>(
        `/api/inspections/${id.value}/attachments/upload`,
        { method: 'POST', body: input },
      )

      await $fetch(createResponse.uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'x-upsert': 'true',
        },
      })

      let imageWidth: number | null = null
      let imageHeight: number | null = null
      if (file.type.startsWith('image/')) {
        const dimensions = await readImageDimensions(file)
        imageWidth = dimensions.width
        imageHeight = dimensions.height
      }

      const completeInput: CompleteAttachmentUploadInput & { attachmentId: string } = {
        attachmentId: createResponse.attachment.id,
        imageWidth,
        imageHeight,
      }

      const completed = await requestFetch<AttachmentResponse>(
        `/api/inspections/${id.value}/attachments/complete`,
        { method: 'POST', body: completeInput },
      )

      attachments.value = [...attachments.value.filter((item) => item.id !== completed.id), completed]
        .sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt))

      return completed
    } catch (uploadError) {
      error.value = extractAttachmentErrorMessage(uploadError)
      throw uploadError
    } finally {
      uploading.value = false
    }
  }

  async function updateAttachment(
    attachmentId: string,
    input: UpdateAttachmentInput,
  ): Promise<AttachmentResponse> {
    const updated = await requestFetch<AttachmentResponse>(`/api/attachments/${attachmentId}`, {
      method: 'PATCH',
      body: input,
    })
    attachments.value = attachments.value.map((item) =>
      item.id === updated.id ? updated : item,
    )
    return updated
  }

  async function archiveAttachment(attachmentId: string): Promise<AttachmentResponse> {
    const updated = await requestFetch<AttachmentResponse>(
      `/api/attachments/${attachmentId}/archive`,
      { method: 'POST' },
    )
    attachments.value = attachments.value.filter((item) => item.id !== updated.id)
    return updated
  }

  async function restoreAttachment(attachmentId: string): Promise<AttachmentResponse> {
    const updated = await requestFetch<AttachmentResponse>(
      `/api/attachments/${attachmentId}/restore`,
      { method: 'POST' },
    )
    attachments.value = [...attachments.value, updated].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt),
    )
    return updated
  }

  async function getSignedUrl(attachmentId: string): Promise<AttachmentSignedUrlResponse> {
    return requestFetch<AttachmentSignedUrlResponse>(
      `/api/attachments/${attachmentId}/signed-url`,
    )
  }

  function attachmentsForOwner(options: {
    inspectionAreaId?: string | null
    inspectionSurfaceId?: string | null
  }): AttachmentResponse[] {
    return attachments.value.filter((attachment) => {
      if (options.inspectionSurfaceId) {
        return attachment.inspectionSurfaceId === options.inspectionSurfaceId
      }
      if (options.inspectionAreaId) {
        return (
          attachment.inspectionAreaId === options.inspectionAreaId &&
          !attachment.inspectionSurfaceId
        )
      }
      return (
        attachment.inspectionId &&
        !attachment.inspectionAreaId &&
        !attachment.inspectionSurfaceId
      )
    })
  }

  return {
    attachments,
    status,
    error,
    uploading,
    fetchAttachments,
    uploadFile,
    updateAttachment,
    archiveAttachment,
    restoreAttachment,
    getSignedUrl,
    attachmentsForOwner,
  }
}

function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve({ width: image.naturalWidth, height: image.naturalHeight })
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Unable to read image dimensions'))
    }
    image.src = url
  })
}
