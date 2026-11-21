import type { AuthSession } from '../types/auth'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthSnapshot {
  status: AuthStatus
  session: AuthSession | null
  error: string | null
}

let snapshot: AuthSnapshot = {
  status: 'loading',
  session: null,
  error: null,
}

const listeners = new Set<() => void>()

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
  listeners.forEach((listener) => listener())
}

export function setAuthLoading(): void {
  snapshot = { status: 'loading', session: null, error: null }
  listeners.forEach((listener) => listener())
}

export function setAuthFailure(error: string): void {
  snapshot = { status: 'unauthenticated', session: null, error }
  listeners.forEach((listener) => listener())
}
