import { useEffect, useState, type FormEvent } from 'react'
import {
  Alert,
  Button,
  Card,
  Col,
  Container,
  Form,
  Row,
  Spinner,
} from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'
import {
  isOAuthProviderConfigured,
  beginOAuth,
} from '../services/oauthService'
import { getSafeReturnPath, roleHomePaths, roleLabels } from '../utils/accessControl'
import {
  isUserRole,
  USER_ROLES,
  type OAuthProvider,
  type UserRole,
} from '../types/auth'

interface LoginLocationState {
  from?: {
    pathname?: string
    search?: string
    hash?: string
  }
}

export default function LoginPage() {
  const { status, session, signIn } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mockRole, setMockRole] = useState<UserRole>('GUEST')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (status !== 'authenticated' || !session) {
      return
    }

    const state = location.state as LoginLocationState | null
    const returnPath = getSafeReturnPath(
      state?.from
        ? `${state.from.pathname ?? ''}${state.from.search ?? ''}${state.from.hash ?? ''}`
        : null,
    )
    navigate(returnPath ?? roleHomePaths[session.user.role], { replace: true })
  }, [location.state, navigate, session, status])

  if (status === 'loading') {
    return (
      <Container className="py-5 text-center" role="status">
        <Spinner animation="border" aria-hidden="true" />
        <span className="visually-hidden">Đang khôi phục phiên đăng nhập</span>
      </Container>
    )
  }

  if (status === 'authenticated') {
    return (
      <Container className="py-5 text-center" role="status">
        <Spinner animation="border" aria-hidden="true" />
        <span className="visually-hidden">Đang chuyển hướng</span>
      </Container>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    setIsSubmitting(true)
    try {
      await signIn({ email: email.trim(), password }, mockRole)
      setPassword('')
    } catch {
      setError('Không thể đăng nhập. Vui lòng kiểm tra thông tin và thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleOAuth(provider: OAuthProvider) {
    setError(null)
    try {
      await beginOAuth(provider)
    } catch {
      setError(
        'Không thể bắt đầu đăng nhập qua nhà cung cấp này. Vui lòng thử lại.',
      )
    }
  }

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col xs={12} sm={10} md={8} lg={5}>
          <Card className="shadow-sm">
            <Card.Body className="p-4 p-md-5">
              <p className="text-primary fw-semibold mb-2">SMARTHOTEL</p>
              <h1 className="h2 mb-2">Đăng nhập</h1>
              <p className="text-body-secondary mb-4">
                Đăng nhập để tiếp tục sử dụng các chức năng theo vai trò của
                bạn.
              </p>

              {error && (
                <Alert variant="danger" role="alert">
                  {error}
                </Alert>
              )}

              <Form onSubmit={(event) => void handleSubmit(event)}>
                <Form.Group className="mb-3" controlId="login-email">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    autoComplete="username"
                    placeholder="ten@vidu.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="login-password">
                  <Form.Label>Mật khẩu</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </Form.Group>

                {import.meta.env.DEV && (
                  <Form.Group className="mb-4" controlId="mock-role">
                    <Form.Label>Vai trò mô phỏng (chỉ môi trường dev)</Form.Label>
                    <Form.Select
                      value={mockRole}
                      onChange={(event) => {
                        const selectedRole = event.target.value
                        if (isUserRole(selectedRole)) {
                          setMockRole(selectedRole)
                        }
                      }}
                      disabled={isSubmitting}
                    >
                      {USER_ROLES.map((role) => (
                        <option value={role} key={role}>
                          {roleLabels[role]}
                        </option>
                      ))}
                    </Form.Select>
                    <Form.Text>
                      Không dùng lựa chọn này để phân quyền trong môi trường
                      thật.
                    </Form.Text>
                  </Form.Group>
                )}

                <Button
                  type="submit"
                  className="w-100"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner
                        size="sm"
                        animation="border"
                        className="me-2"
                        aria-hidden="true"
                      />
                      Đang đăng nhập…
                    </>
                  ) : (
                    'Đăng nhập'
                  )}
                </Button>
              </Form>

              <div className="d-flex align-items-center gap-3 my-4">
                <hr className="flex-grow-1" />
                <span className="small text-body-secondary">hoặc</span>
                <hr className="flex-grow-1" />
              </div>

              <div className="d-grid gap-2">
                <Button
                  variant="outline-secondary"
                  onClick={() => void handleOAuth('google')}
                  disabled={
                    isSubmitting || !isOAuthProviderConfigured('google')
                  }
                >
                  Tiếp tục với Google
                </Button>
                <Button
                  variant="outline-secondary"
                  onClick={() => void handleOAuth('facebook')}
                  disabled={
                    isSubmitting || !isOAuthProviderConfigured('facebook')
                  }
                >
                  Tiếp tục với Facebook
                </Button>
              </div>
              <p className="small text-body-secondary mt-3 mb-0">
                Social login cần cấu hình client ID trong biến môi trường. Đăng
                nhập hiện đang dùng dữ liệu mock.
              </p>
              <div className="text-center mt-4">
                <Link to="/">Quay lại trang chủ</Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}
