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
  login as loginService,
  logout as logoutService,
  register as registerService,
  restoreSession,
} from '../services/authService'
import type { LoginCredentials, RegisterPayload } from '../types/auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeToAuth,
    getAuthSnapshot,
    getAuthSnapshot,
  )

  useEffect(() => {
    let isCurrent = true

    void restoreSession()
      .then((session) => {
        if (isCurrent) {
          setAuthSession(session)
        }
      })
      .catch(() => {
        if (isCurrent) {
          setAuthFailure('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
        }
      })

    return () => {
      isCurrent = false
    }
  }, [])

  const signIn = useCallback(async (credentials: LoginCredentials) => {
    setAuthLoading()
    try {
      const session = await loginService(credentials)
      setAuthSession(session)
    } catch (error) {
      setAuthSession(null)
      throw error
    }
  }, [])

  const signOut = useCallback(async () => {
    const refreshToken = getAuthSnapshot().session?.refreshToken
    try {
      await logoutService(refreshToken)
    } finally {
      setAuthSession(null)
    }
  }, [])

  const register = useCallback(
    async (payload: RegisterPayload) => {
      await registerService(payload)
      await signIn({ username: payload.username, password: payload.password })
    },
    [signIn],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      status: snapshot.status,
      session: snapshot.session,
      error: snapshot.error,
      signIn,
      signOut,
      register,
    }),
    [register, signIn, signOut, snapshot],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
