import { describe, expect, it } from 'vitest'
import { AttachmentError } from '~/lib/attachment/attachment.errors'
import {
  resolveAttachmentOwnerFields,
  validateCreateAttachmentUploadInput,
} from '~/lib/attachment/attachment.validation'

describe('attachment validation', () => {
  it('accepts valid image upload input', () => {
    const input = validateCreateAttachmentUploadInput({
      originalFilename: 'photo.jpg',
      mimeType: 'image/jpeg',
      fileSize: 1024,
    })

    expect(input.originalFilename).toBe('photo.jpg')
    expect(input.mimeType).toBe('image/jpeg')
  })

  it('rejects unsupported mime type', () => {
    expect(() =>
      validateCreateAttachmentUploadInput({
        originalFilename: 'video.mp4',
        mimeType: 'video/mp4',
        fileSize: 1024,
      }),
    ).toThrow(AttachmentError)
  })

  it('rejects oversized image', () => {
    expect(() =>
      validateCreateAttachmentUploadInput({
        originalFilename: 'large.jpg',
        mimeType: 'image/jpeg',
        fileSize: 21 * 1024 * 1024,
      }),
    ).toThrow(AttachmentError)
  })

  it('requires area id for surface owner', () => {
    expect(() =>
      validateCreateAttachmentUploadInput({
        originalFilename: 'photo.jpg',
        mimeType: 'image/jpeg',
        fileSize: 1024,
        inspectionSurfaceId: 'surf_1',
      }),
    ).toThrow(AttachmentError)
  })

  it('resolves exactly one owner field', () => {
    expect(resolveAttachmentOwnerFields('in_1', null, null)).toEqual({
      inspectionId: 'in_1',
      inspectionAreaId: null,
      inspectionSurfaceId: null,
    })

    expect(resolveAttachmentOwnerFields('in_1', 'area_1', null)).toEqual({
      inspectionId: null,
      inspectionAreaId: 'area_1',
      inspectionSurfaceId: null,
    })

    expect(resolveAttachmentOwnerFields('in_1', 'area_1', 'surf_1')).toEqual({
      inspectionId: null,
      inspectionAreaId: null,
      inspectionSurfaceId: 'surf_1',
    })
  })
})
