/* eslint-disable no-unused-vars -- Storage port method signatures */
export interface SignedUploadUrl {
  signedUrl: string
  token: string
  path: string
}

export interface SignedDownloadUrl {
  signedUrl: string
  expiresAt: Date
}

export interface StoragePort {
  createSignedUploadUrl(path: string): Promise<SignedUploadUrl>
  createSignedDownloadUrl(path: string, expiresInSeconds?: number): Promise<SignedDownloadUrl>
  objectExists(path: string): Promise<boolean>
  getObjectSize(path: string): Promise<number | null>
}

export const DEFAULT_SIGNED_DOWNLOAD_TTL_SECONDS = 3600

export const INSPECTION_ATTACHMENTS_BUCKET = 'inspection-attachments'
