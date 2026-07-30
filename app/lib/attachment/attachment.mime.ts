export const ALLOWED_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'heic'])
export const ALLOWED_DOCUMENT_EXTENSIONS = new Set(['pdf'])

export const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'application/pdf',
])

export const IMAGE_MAX_BYTES = 20 * 1024 * 1024
export const PDF_MAX_BYTES = 50 * 1024 * 1024

export function isAllowedMimeType(mimeType: string): boolean {
  return ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())
}

export function isImageMimeType(mimeType: string): boolean {
  return mimeType.toLowerCase().startsWith('image/')
}

export function isPdfMimeType(mimeType: string): boolean {
  return mimeType.toLowerCase() === 'application/pdf'
}

export function maxBytesForMimeType(mimeType: string): number {
  return isPdfMimeType(mimeType) ? PDF_MAX_BYTES : IMAGE_MAX_BYTES
}

export function extensionFromFilename(filename: string): string {
  const lastDot = filename.lastIndexOf('.')
  if (lastDot <= 0 || lastDot === filename.length - 1) {
    return ''
  }
  return filename.slice(lastDot + 1).toLowerCase()
}

export function normalizeExtension(extension: string): string {
  return extension.replace(/^\./, '').toLowerCase()
}

export function isAllowedExtension(extension: string): boolean {
  const normalized = normalizeExtension(extension)
  return ALLOWED_IMAGE_EXTENSIONS.has(normalized) || ALLOWED_DOCUMENT_EXTENSIONS.has(normalized)
}

export function mimeMatchesExtension(mimeType: string, extension: string): boolean {
  const normalized = normalizeExtension(extension)
  const mime = mimeType.toLowerCase()

  if (normalized === 'jpg' || normalized === 'jpeg') {
    return mime === 'image/jpeg' || mime === 'image/jpg'
  }
  if (normalized === 'png') return mime === 'image/png'
  if (normalized === 'webp') return mime === 'image/webp'
  if (normalized === 'heic') return mime === 'image/heic'
  if (normalized === 'pdf') return mime === 'application/pdf'

  return false
}
