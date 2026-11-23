import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { getAuthSnapshot, setAuthSession } from '../contexts/authStore'

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    authRetryAttempted?: boolean
  }
}

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

let refreshInFlight: Promise<string> | null = null

async function requestNewAccessToken(): Promise<string> {
  const session = getAuthSnapshot().session
  if (!session?.refreshToken) {
    throw new Error('Không có refresh token.')
  }

  const { data } = await axios.post<{ access: string }>(
    `${baseURL}/auth/refresh/`,
    { refresh: session.refreshToken },
    { headers: { 'Content-Type': 'application/json' } },
  )

  const current = getAuthSnapshot().session
  if (current) {
    setAuthSession({ ...current, accessToken: data.access })
  }

  return data.access
}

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
    const url = config?.url ?? ''
    const isRefreshCall = url.includes('/auth/refresh/')
    const isAuthCall =
      url.includes('/auth/login/') || url.includes('/register/')

    if (
      error.response?.status !== 401 ||
      !config ||
      isRefreshCall ||
      isAuthCall ||
      config.authRetryAttempted
    ) {
      if (error.response?.status === 401 && !isRefreshCall && !isAuthCall) {
        setAuthSession(null)
      }
      return Promise.reject(error)
    }

    config.authRetryAttempted = true
    refreshInFlight ??= requestNewAccessToken().finally(() => {
      refreshInFlight = null
    })

    try {
      await refreshInFlight
      return await apiClient.request(config)
    } catch {
      setAuthSession(null)
      return Promise.reject(error)
    }
  },
)
