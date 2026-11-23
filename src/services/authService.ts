import { apiClient } from './apiClient'
import { getAuthSnapshot, setAuthSession } from '../contexts/authStore'
import {
  isUserRole,
  type AuthSession,
  type AuthUser,
  type LoginCredentials,
  type LoginResponse,
  type ProfileResponse,
  type RegisterPayload,
} from '../types/auth'

function toAuthUser(profile: ProfileResponse): AuthUser {
  if (!isUserRole(profile.role)) {
    throw new Error('Tài khoản có vai trò không hợp lệ.')
  }

  return {
    id: profile.id,
    username: profile.username,
    email: profile.email,
    role: profile.role,
    phone_number: profile.phone_number,
    avatar: profile.avatar,
  }
}

export async function getProfile(): Promise<AuthUser> {
  const { data } = await apiClient.get<ProfileResponse>('/users/me/')
  return toAuthUser(data)
}

export async function login(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  const { data } = await apiClient.post<LoginResponse>(
    '/auth/login/',
    credentials,
  )

  if (!isUserRole(data.role)) {
    throw new Error('Tài khoản có vai trò không hợp lệ.')
  }

  const session: AuthSession = {
    accessToken: data.access,
    refreshToken: data.refresh,
    user: {
      id: 0,
      username: data.username,
      email: data.email,
      role: data.role,
      phone_number: null,
      avatar: data.avatar,
    },
  }

  setAuthSession(session)

  try {
    const user = await getProfile()
    return { ...session, user }
  } catch {
    return session
  }
}

export async function restoreSession(): Promise<AuthSession | null> {
  const current = getAuthSnapshot().session
  if (!current) {
    return null
  }

  const user = await getProfile()
  return { ...current, user }
}

export async function logout(refreshToken: string | undefined): Promise<void> {
  if (!refreshToken) {
    return
  }

  try {
    await apiClient.post('/auth/logout/', { refresh: refreshToken })
  } catch {
    return
  }
}

export async function register(payload: RegisterPayload): Promise<void> {
  await apiClient.post('/register/', payload)
}
