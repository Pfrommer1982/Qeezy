import { describe, expect, it } from 'vitest'
import {
  extensionFromFilename,
  isAllowedExtension,
  isAllowedMimeType,
  maxBytesForMimeType,
  mimeMatchesExtension,
} from '~/lib/attachment/attachment.mime'

describe('attachment mime validation', () => {
  it('allows supported image and pdf extensions', () => {
    expect(isAllowedExtension('jpg')).toBe(true)
    expect(isAllowedExtension('jpeg')).toBe(true)
    expect(isAllowedExtension('png')).toBe(true)
    expect(isAllowedExtension('webp')).toBe(true)
    expect(isAllowedExtension('heic')).toBe(true)
    expect(isAllowedExtension('pdf')).toBe(true)
  })

  it('rejects unsupported extensions', () => {
    expect(isAllowedExtension('gif')).toBe(false)
    expect(isAllowedExtension('svg')).toBe(false)
    expect(isAllowedExtension('zip')).toBe(false)
    expect(isAllowedExtension('exe')).toBe(false)
  })

  it('matches mime type to extension', () => {
    expect(mimeMatchesExtension('image/jpeg', 'jpg')).toBe(true)
    expect(mimeMatchesExtension('image/png', 'png')).toBe(true)
    expect(mimeMatchesExtension('application/pdf', 'pdf')).toBe(true)
    expect(mimeMatchesExtension('image/png', 'pdf')).toBe(false)
  })

  it('enforces size limits by mime type', () => {
    expect(maxBytesForMimeType('image/png')).toBe(20 * 1024 * 1024)
    expect(maxBytesForMimeType('application/pdf')).toBe(50 * 1024 * 1024)
  })

  it('extracts extension from filename', () => {
    expect(extensionFromFilename('photo.JPG')).toBe('jpg')
    expect(extensionFromFilename('report.pdf')).toBe('pdf')
  })

  it('allows supported mime types only', () => {
    expect(isAllowedMimeType('image/webp')).toBe(true)
    expect(isAllowedMimeType('video/mp4')).toBe(false)
  })
})
