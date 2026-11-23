export const USER_ROLES = [
  'CUSTOMER',
  'RECEPTIONIST',
  'HOUSEKEEPER',
  'ACCOUNTANT',
  'MANAGER',
] as const

export type UserRole = (typeof USER_ROLES)[number]

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && USER_ROLES.some((role) => role === value)
}

export interface AuthUser {
  id: number
  username: string
  email: string
  role: UserRole
  phone_number: string | null
  avatar: string | null
}

export interface AuthSession {
  accessToken: string
  refreshToken: string
  user: AuthUser
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
  phone_number?: string
}

export interface LoginResponse {
  access: string
  refresh: string
  username: string
  email: string
  role: string
  avatar: string | null
}

export interface ProfileResponse {
  id: number
  username: string
  email: string
  phone_number: string | null
  avatar: string | null
  role: string
}
