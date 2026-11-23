import type { AuthSession } from '../types/auth'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthSnapshot {
  status: AuthStatus
  session: AuthSession | null
  error: string | null
}

const SESSION_STORAGE_KEY = 'smarthotel.auth.session'

function readStoredSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as Partial<AuthSession>
    if (
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.refreshToken !== 'string' ||
      !parsed.user ||
      typeof parsed.user.username !== 'string'
    ) {
      return null
    }

    return parsed as AuthSession
  } catch {
    return null
  }
}

function persistSession(session: AuthSession | null): void {
  try {
    if (session) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
    }
  } catch {
    return
  }
}

let snapshot: AuthSnapshot = {
  status: 'loading',
  session: readStoredSession(),
  error: null,
}

const listeners = new Set<() => void>()

function emit(): void {
  listeners.forEach((listener) => listener())
}

export function getAuthSnapshot(): AuthSnapshot {
  return snapshot
}

export function subscribeToAuth(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setAuthSession(session: AuthSession | null): void {
  snapshot = {
    status: session ? 'authenticated' : 'unauthenticated',
    session,
    error: null,
  }
  persistSession(session)
  emit()
}

export function setAuthLoading(): void {
  snapshot = { status: 'loading', session: snapshot.session, error: null }
  emit()
}

export function setAuthFailure(error: string): void {
  snapshot = { status: 'unauthenticated', session: null, error }
  persistSession(null)
  emit()
}
