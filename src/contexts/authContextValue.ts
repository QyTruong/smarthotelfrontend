import { createContext } from 'react'
import type {
  AuthSession,
  LoginCredentials,
  RegisterPayload,
} from '../types/auth'

export interface AuthContextValue {
  status: 'loading' | 'authenticated' | 'unauthenticated'
  session: AuthSession | null
  error: string | null
  signIn: (credentials: LoginCredentials) => Promise<void>
  signOut: () => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
