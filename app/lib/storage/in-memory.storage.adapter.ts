import {
  DEFAULT_SIGNED_DOWNLOAD_TTL_SECONDS,
  type SignedDownloadUrl,
  type SignedUploadUrl,
  type StoragePort,
} from '~/lib/storage/storage.port'

interface StoredObject {
  data: Buffer
  contentType: string
}

export class InMemoryStorageAdapter implements StoragePort {
  private readonly objects = new Map<string, StoredObject>()

  clear(): void {
    this.objects.clear()
  }

  put(path: string, data: Buffer, contentType: string): void {
    this.objects.set(path, { data, contentType })
  }

  async createSignedUploadUrl(path: string): Promise<SignedUploadUrl> {
    return {
      signedUrl: `/api/e2e/storage/upload?path=${encodeURIComponent(path)}`,
      token: `e2e-token-${path}`,
      path,
    }
  }

  async createSignedDownloadUrl(
    path: string,
    expiresInSeconds = DEFAULT_SIGNED_DOWNLOAD_TTL_SECONDS,
  ): Promise<SignedDownloadUrl> {
    return {
      signedUrl: `/api/e2e/storage/download?path=${encodeURIComponent(path)}`,
      expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
    }
  }

  async objectExists(path: string): Promise<boolean> {
    return this.objects.has(path)
  }

  async getObjectSize(path: string): Promise<number | null> {
    const object = this.objects.get(path)
    return object ? object.data.byteLength : null
  }

  getObject(path: string): StoredObject | null {
    return this.objects.get(path) ?? null
  }
}

let sharedInMemoryStorage: InMemoryStorageAdapter | null = null

export function getInMemoryStorageAdapter(): InMemoryStorageAdapter {
  if (!sharedInMemoryStorage) {
    sharedInMemoryStorage = new InMemoryStorageAdapter()
  }
  return sharedInMemoryStorage
}

export function resetInMemoryStorageAdapter(): void {
  sharedInMemoryStorage?.clear()
  sharedInMemoryStorage = null
}
