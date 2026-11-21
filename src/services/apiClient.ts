import axios, {
  AxiosError,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from 'axios'
import {
  getAuthSnapshot,
  setAuthSession,
} from '../contexts/authStore'
import { refreshSession } from './authService'

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    authRetryAttempted?: boolean
  }
}

const offlineAdapter: AxiosAdapter = async (config) => {
  throw new AxiosError(
    'HTTP requests are disabled while the frontend uses mock services.',
    AxiosError.ERR_NOT_SUPPORT,
    config,
  )
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  adapter: offlineAdapter,
})

let refreshInFlight: Promise<Awaited<ReturnType<typeof refreshSession>>> | null =
  null

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const accessToken = getAuthSnapshot().session?.accessToken
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`)
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config
    if (
      error.response?.status !== 401 ||
      !config ||
      config.url?.startsWith('/api/v1/auth/') ||
      config.authRetryAttempted
    ) {
      if (error.response?.status === 401 && config?.authRetryAttempted) {
        setAuthSession(null)
      }
      return Promise.reject(error)
    }

    config.authRetryAttempted = true
    refreshInFlight ??= refreshSession().finally(() => {
      refreshInFlight = null
    })

    try {
      const session = await refreshInFlight
      setAuthSession(session)

      const method = config.method?.toUpperCase()
      if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
        return Promise.reject(error)
      }

      return await apiClient.request(config)
    } catch {
      setAuthSession(null)
      return Promise.reject(error)
    }
  },
)
