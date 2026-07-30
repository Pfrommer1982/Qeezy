import { AttachmentError } from '~/lib/attachment/attachment.errors'
import { isE2eAuthMockEnabled } from '../../../utils/e2e-auth'
import { getAttachmentStorageForE2e } from '../../../utils/attachment-services'
import { getE2eMockAttachmentById } from '../../../utils/e2e-attachments'

export default defineEventHandler(async (event) => {
  if (!isE2eAuthMockEnabled()) {
    throw createError({ statusCode: 404 })
  }

  const query = getQuery(event)
  const path = typeof query.path === 'string' ? query.path : ''
  if (!path || path.includes('..') || path.startsWith('/')) {
    throw AttachmentError.validation('Invalid storage path.')
  }

  const rawBody = await readRawBody(event, false)
  if (!rawBody || rawBody.byteLength === 0) {
    throw AttachmentError.validation('Empty file upload.')
  }

  const contentType = getRequestHeader(event, 'content-type') ?? 'application/octet-stream'
  getAttachmentStorageForE2e().put(path, Buffer.from(rawBody), contentType)

  return { ok: true, path, size: rawBody.byteLength }
})
