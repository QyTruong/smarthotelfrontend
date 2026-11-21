import { getAuthSnapshot } from '../contexts/authStore'
import type {
  AuthSession,
  LoginCredentials,
  OAuthProvider,
  UserRole,
} from '../types/auth'

const MOCK_DELAY_MS = 500

function delay(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, MOCK_DELAY_MS))
}

export async function login(
  credentials: LoginCredentials,
  mockRole: UserRole = 'GUEST',
): Promise<AuthSession> {
  // TODO: POST /api/v1/auth/login - Payload: credentials
  if (!import.meta.env.DEV) {
    throw new Error('Authentication mock is available in development only')
  }
  await delay()

  return Promise.resolve({
    accessToken: 'mock_access_token',
    user: {
      id: `mock-${credentials.email.toLowerCase()}`,
      email: credentials.email,
      role: import.meta.env.DEV ? mockRole : 'GUEST',
    },
  })
}

export async function restoreSession(): Promise<AuthSession | null> {
  // TODO: GET /api/v1/auth/me - Payload: {}
  await delay()

  return Promise.resolve(null)
}

export async function refreshSession(): Promise<AuthSession> {
  // TODO: POST /api/v1/auth/refresh - Payload: {}
  await delay()

  const session = getAuthSnapshot().session
  if (!session) {
    throw new Error('No active session to refresh')
  }

  return Promise.resolve({
    ...session,
    accessToken: 'mock_refreshed_access_token',
  })
}

export async function logout(): Promise<void> {
  // TODO: POST /api/v1/auth/logout - Payload: {}
  await delay()

  return Promise.resolve()
}

export async function exchangeOAuthCode(
  provider: OAuthProvider,
  code: string,
  codeVerifier: string,
): Promise<AuthSession> {
  // TODO: POST /api/v1/auth/oauth/${provider}/callback - Payload: { code, codeVerifier }
  if (!import.meta.env.DEV) {
    throw new Error('OAuth callback mock is available in development only')
  }
  await delay()
  if (!code || !codeVerifier) {
    throw new Error('The OAuth callback is missing required credentials')
  }

  return Promise.resolve({
    accessToken: `mock_${provider}_access_token`,
    user: {
      id: `mock-${provider}-user`,
      email: `${provider}.user@smarthotel.local`,
      role: 'GUEST',
    },
  })
}
