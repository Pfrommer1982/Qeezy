import type { AuthUser, SessionResponse } from '~/types/auth'

declare module 'h3' {
  interface H3EventContext {
    auth?: {
      user: AuthUser
      accessToken: string
    }
  }
}

export {}
