export const USER_ROLES = [
  'GUEST',
  'RECEPTIONIST',
  'HOUSEKEEPING',
  'ACCOUNTING',
] as const

export type UserRole = (typeof USER_ROLES)[number]

export type OAuthProvider = 'google' | 'facebook'

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && USER_ROLES.some((role) => role === value)
}

export interface AuthUser {
  id: string
  email: string
  role: UserRole
}

export interface AuthSession {
  accessToken: string
  user: AuthUser
}

export interface LoginCredentials {
  email: string
  password: string
}
