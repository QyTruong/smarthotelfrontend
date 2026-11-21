import { createContext } from 'react'
import type {
  AuthSession,
  LoginCredentials,
  OAuthProvider,
  UserRole,
} from '../types/auth'

export interface AuthContextValue {
  status: 'loading' | 'authenticated' | 'unauthenticated'
  session: AuthSession | null
  error: string | null
  signIn: (credentials: LoginCredentials, mockRole: UserRole) => Promise<void>
  signOut: () => Promise<void>
  completeOAuth: (
    provider: OAuthProvider,
    code: string,
    codeVerifier: string,
  ) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
