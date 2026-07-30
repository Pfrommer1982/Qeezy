import { isE2eAuthMockEnabled } from '../../../utils/e2e-auth'
import { getAttachmentStorageForE2e } from '../../../utils/attachment-services'
import { getE2eMockAttachmentById } from '../../../utils/e2e-attachments'

export default defineEventHandler(async (event) => {
  if (!isE2eAuthMockEnabled()) {
    throw createError({ statusCode: 404 })
  }

  const query = getQuery(event)
  const path = typeof query.path === 'string' ? query.path : ''
  const attachmentId = typeof query.attachmentId === 'string' ? query.attachmentId : null

  let storagePath = path
  if (attachmentId) {
    const attachment = getE2eMockAttachmentById(attachmentId)
    if (!attachment) {
      throw createError({ statusCode: 404 })
    }
    storagePath = attachment.storagePath
  }

  const object = getAttachmentStorageForE2e().getObject(storagePath)
  if (!object) {
    throw createError({ statusCode: 404 })
  }

  setHeader(event, 'Content-Type', object.contentType)
  setHeader(event, 'Cache-Control', 'private, no-store')
  return object.data
})
