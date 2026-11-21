import { useEffect, useRef, useState } from 'react'
import { Alert, Container, Spinner } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'
import {
  clearOAuthTransaction,
  consumeOAuthTransaction,
} from '../services/oauthService'
import { roleHomePaths } from '../utils/accessControl'

export default function OAuthCallbackPage() {
  const { completeOAuth } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const callbackStarted = useRef(false)

  useEffect(() => {
    if (callbackStarted.current) {
      return
    }
    callbackStarted.current = true

    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const state = params.get('state')
    const providerError = params.get('error')
    window.history.replaceState(null, document.title, window.location.pathname)

    void Promise.resolve()
      .then(() => {
        if (providerError || !code || !state) {
          clearOAuthTransaction()
          throw new Error('OAUTH_CALLBACK_INVALID')
        }
        const transaction = consumeOAuthTransaction(state)
        if (!transaction) {
          throw new Error('OAUTH_TRANSACTION_INVALID')
        }
        return completeOAuth(transaction.provider, code, transaction.codeVerifier)
      })
      .then(() => {
        navigate(roleHomePaths.GUEST, { replace: true })
      })
      .catch(() => {
        setError(
          providerError || !code || !state
            ? 'Đăng nhập qua nhà cung cấp thất bại hoặc đã bị hủy.'
            : 'Không thể hoàn tất đăng nhập. Vui lòng kiểm tra phiên và thử lại.',
        )
      })
  }, [completeOAuth, navigate])

  return (
    <Container className="py-5">
      {error ? (
        <Alert variant="danger" className="mx-auto" style={{ maxWidth: 560 }}>
          <Alert.Heading>Không thể đăng nhập</Alert.Heading>
          <p>{error}</p>
          <Link to="/login" className="btn btn-outline-danger">
            Quay lại đăng nhập
          </Link>
        </Alert>
      ) : (
        <div className="text-center" role="status">
          <Spinner animation="border" aria-hidden="true" />
          <p className="mt-3">Đang hoàn tất đăng nhập…</p>
        </div>
      )}
    </Container>
  )
}
