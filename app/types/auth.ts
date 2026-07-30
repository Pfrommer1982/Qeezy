export interface AuthCredentials {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  emailConfirmed: boolean
}

export interface AuthSession {
  accessToken: string
  refreshToken: string
  expiresAt: number
  user: AuthUser
}

export interface SessionResponse {
  user: AuthUser | null
  expiresAt: number | null
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated'

export interface SignUpInput extends AuthCredentials {
  name?: string
}

export interface ResetPasswordInput {
  password: string
  accessToken: string
  refreshToken: string
}
