import type { OAuthProvider } from '../types/auth'

interface OAuthTransaction {
  provider: OAuthProvider
  state: string
  codeVerifier: string
}

const OAUTH_TRANSACTION_KEY = 'smarthotel.oauth.transaction'
const encoder = new TextEncoder()

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })

  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

function randomBase64Url(byteLength: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength))
  return toBase64Url(bytes)
}

function getProviderConfiguration(
  provider: OAuthProvider,
): { clientId: string; authorizationEndpoint: string; scope: string } | null {
  if (provider === 'google') {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    return clientId
      ? {
          clientId,
          authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
          scope: 'openid email profile',
        }
      : null
  }

  const appId = import.meta.env.VITE_FACEBOOK_APP_ID
  return appId
    ? {
        clientId: appId,
        authorizationEndpoint: 'https://www.facebook.com/v21.0/dialog/oauth',
        scope: 'email,public_profile',
      }
    : null
}

export function isOAuthProviderConfigured(provider: OAuthProvider): boolean {
  return import.meta.env.DEV && getProviderConfiguration(provider) !== null
}

export async function beginOAuth(provider: OAuthProvider): Promise<void> {
  if (!import.meta.env.DEV) {
    throw new Error('OAuth provider integration is not enabled')
  }

  const configuration = getProviderConfiguration(provider)
  if (!configuration) {
    throw new Error(`${provider} login is not configured`)
  }

  const state = randomBase64Url(32)
  const codeVerifier = randomBase64Url(48)
  const challengeBytes = await crypto.subtle.digest(
    'SHA-256',
    encoder.encode(codeVerifier),
  )
  const codeChallenge = toBase64Url(new Uint8Array(challengeBytes))
  const transaction: OAuthTransaction = { provider, state, codeVerifier }
  sessionStorage.setItem(OAUTH_TRANSACTION_KEY, JSON.stringify(transaction))

  const callbackUrl = new URL('/auth/callback', window.location.origin)
  const authorizationUrl = new URL(configuration.authorizationEndpoint)
  authorizationUrl.search = new URLSearchParams({
    client_id: configuration.clientId,
    redirect_uri: callbackUrl.toString(),
    response_type: 'code',
    scope: configuration.scope,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  }).toString()

  window.location.assign(authorizationUrl)
}

export function consumeOAuthTransaction(
  expectedState: string,
): Pick<OAuthTransaction, 'provider' | 'codeVerifier'> | null {
  const serializedTransaction = sessionStorage.getItem(OAUTH_TRANSACTION_KEY)
  sessionStorage.removeItem(OAUTH_TRANSACTION_KEY)

  if (!serializedTransaction) {
    return null
  }

  try {
    const transaction = JSON.parse(serializedTransaction) as OAuthTransaction
    if (
      transaction.state !== expectedState ||
      (transaction.provider !== 'google' &&
        transaction.provider !== 'facebook') ||
      typeof transaction.codeVerifier !== 'string'
    ) {
      return null
    }

    return {
      provider: transaction.provider,
      codeVerifier: transaction.codeVerifier,
    }
  } catch {
    return null
  }
}

export function clearOAuthTransaction(): void {
  sessionStorage.removeItem(OAUTH_TRANSACTION_KEY)
}
