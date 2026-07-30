import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { AttachmentError } from '~/lib/attachment/attachment.errors'
import {
  DEFAULT_SIGNED_DOWNLOAD_TTL_SECONDS,
  INSPECTION_ATTACHMENTS_BUCKET,
  type SignedDownloadUrl,
  type SignedUploadUrl,
  type StoragePort,
} from '~/lib/storage/storage.port'

export interface SupabaseStorageConfig {
  supabaseUrl: string
  supabaseServiceRoleKey: string
  bucket?: string
}

export function isSupabaseStorageConfigured(config: SupabaseStorageConfig): boolean {
  return Boolean(config.supabaseUrl.trim() && config.supabaseServiceRoleKey.trim())
}

export class SupabaseStorageAdapter implements StoragePort {
  private readonly client: SupabaseClient
  private readonly bucket: string

  constructor(config: SupabaseStorageConfig) {
    this.client = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    this.bucket = config.bucket ?? INSPECTION_ATTACHMENTS_BUCKET
  }

  async createSignedUploadUrl(path: string): Promise<SignedUploadUrl> {
    const { data, error } = await this.client.storage
      .from(this.bucket)
      .createSignedUploadUrl(path)

    if (error || !data) {
      throw new AttachmentError('ATTACHMENT_STORAGE_ERROR', error?.message ?? 'Upload URL failed.', 502)
    }

    return {
      signedUrl: data.signedUrl,
      token: data.token,
      path: data.path,
    }
  }

  async createSignedDownloadUrl(
    path: string,
    expiresInSeconds = DEFAULT_SIGNED_DOWNLOAD_TTL_SECONDS,
  ): Promise<SignedDownloadUrl> {
    const { data, error } = await this.client.storage
      .from(this.bucket)
      .createSignedUrl(path, expiresInSeconds)

    if (error || !data?.signedUrl) {
      throw new AttachmentError('ATTACHMENT_STORAGE_ERROR', error?.message ?? 'Download URL failed.', 502)
    }

    return {
      signedUrl: data.signedUrl,
      expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
    }
  }

  async objectExists(path: string): Promise<boolean> {
    const lastSlash = path.lastIndexOf('/')
    const folder = lastSlash >= 0 ? path.slice(0, lastSlash) : ''
    const filename = lastSlash >= 0 ? path.slice(lastSlash + 1) : path

    const { data, error } = await this.client.storage.from(this.bucket).list(folder, {
      search: filename,
      limit: 1,
    })

    if (error) {
      throw new AttachmentError('ATTACHMENT_STORAGE_ERROR', error.message, 502)
    }

    return Boolean(data?.some((entry) => entry.name === filename))
  }

  async getObjectSize(path: string): Promise<number | null> {
    const lastSlash = path.lastIndexOf('/')
    const folder = lastSlash >= 0 ? path.slice(0, lastSlash) : ''
    const filename = lastSlash >= 0 ? path.slice(lastSlash + 1) : path

    const { data, error } = await this.client.storage.from(this.bucket).list(folder, {
      search: filename,
      limit: 1,
    })

    if (error) {
      throw new AttachmentError('ATTACHMENT_STORAGE_ERROR', error.message, 502)
    }

    const entry = data?.find((item) => item.name === filename)
    if (!entry?.metadata || typeof entry.metadata.size !== 'number') {
      return null
    }

    return entry.metadata.size
  }
}
