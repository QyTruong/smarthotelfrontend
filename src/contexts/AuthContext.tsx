import {
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { AuthContext, type AuthContextValue } from './authContextValue'
import {
  getAuthSnapshot,
  setAuthFailure,
  setAuthLoading,
  setAuthSession,
  subscribeToAuth,
} from './authStore'
import {
  exchangeOAuthCode,
  login as loginService,
  logout as logoutService,
  restoreSession,
} from '../services/authService'
import type {
  LoginCredentials,
  OAuthProvider,
  UserRole,
} from '../types/auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeToAuth,
    getAuthSnapshot,
    getAuthSnapshot,
  )

  useEffect(() => {
    let isCurrent = true
    setAuthLoading()

    void restoreSession()
      .then((session) => {
        if (isCurrent) {
          setAuthSession(session)
        }
      })
      .catch(() => {
        if (isCurrent) {
          setAuthFailure('Không thể khôi phục phiên. Vui lòng đăng nhập lại.')
        }
      })

    return () => {
      isCurrent = false
    }
  }, [])

  const signIn = useCallback(
    async (credentials: LoginCredentials, mockRole: UserRole) => {
      setAuthLoading()
      try {
        const session = await loginService(credentials, mockRole)
        setAuthSession(session)
      } catch (error) {
        setAuthSession(null)
        throw error
      }
    },
    [],
  )

  const signOut = useCallback(async () => {
    try {
      await logoutService()
    } finally {
      setAuthSession(null)
    }
  }, [])

  const completeOAuth = useCallback(
    async (provider: OAuthProvider, code: string, codeVerifier: string) => {
      setAuthLoading()
      try {
        const session = await exchangeOAuthCode(provider, code, codeVerifier)
        setAuthSession(session)
      } catch (error) {
        setAuthSession(null)
        throw error
      }
    },
    [],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      status: snapshot.status,
      session: snapshot.session,
      error: snapshot.error,
      signIn,
      signOut,
      completeOAuth,
    }),
    [completeOAuth, signIn, signOut, snapshot],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
