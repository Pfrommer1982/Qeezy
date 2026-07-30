import { deleteCookie, getCookie, setCookie, type H3Event } from 'h3'

const OAUTH_STORAGE_COOKIE = 'qeezy-supabase-auth'
const OAUTH_STORAGE_MAX_AGE = 600

function readStoreFromCookie(event: H3Event): Record<string, string> {
  const raw = getCookie(event, OAUTH_STORAGE_COOKIE)
  if (!raw) {
    return {}
  }

  try {
    const parsed: unknown = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, string>
    }
  } catch {
    return {}
  }

  return {}
}

export function createSupabaseCookieStorage(event: H3Event) {
  // In-memory cache for the current request so multiple setItem calls
  // do not overwrite each other before the response is sent.
  let store: Record<string, string> | null = null

  function getStore(): Record<string, string> {
    if (!store) {
      store = readStoreFromCookie(event)
    }
    return store
  }

  function persistStore(): void {
    setCookie(event, OAUTH_STORAGE_COOKIE, JSON.stringify(getStore()), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: OAUTH_STORAGE_MAX_AGE,
    })
  }

  return {
    getItem: (key: string): string | null => {
      return getStore()[key] ?? null
    },
    setItem: (key: string, value: string): void => {
      getStore()[key] = value
      persistStore()
    },
    removeItem: (key: string): void => {
      delete getStore()[key]
      persistStore()
    },
  }
}

export function clearSupabaseOAuthStorage(event: H3Event): void {
  deleteCookie(event, OAUTH_STORAGE_COOKIE, { path: '/' })
}
