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
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'
import { getApiErrorMessage } from '../services/apiError'
import { roleHomePaths } from '../utils/accessControl'

export default function RegisterPage() {
  const { status, session, register } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (status === 'authenticated' && session) {
      navigate(roleHomePaths[session.user.role], { replace: true })
    }
  }, [navigate, session, status])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }

    setIsSubmitting(true)
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
        phone_number: phoneNumber.trim() || undefined,
      })
    } catch (cause) {
      setError(getApiErrorMessage(cause, 'Không thể đăng ký tài khoản.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col xs={12} sm={10} md={8} lg={6}>
          <Card className="shadow-sm">
            <Card.Body className="p-4 p-md-5">
              <p className="text-primary fw-semibold mb-2">SMARTHOTEL</p>
              <h1 className="h2 mb-2">Đăng ký khách hàng</h1>
              <p className="text-body-secondary mb-4">
                Tạo tài khoản để đặt phòng và theo dõi lịch sử lưu trú.
              </p>

              {error && (
                <Alert variant="danger" role="alert">
                  {error}
                </Alert>
              )}

              <Form onSubmit={(event) => void handleSubmit(event)}>
                <Form.Group className="mb-3" controlId="register-username">
                  <Form.Label>Tên đăng nhập</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="register-email">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="register-phone">
                  <Form.Label>Số điện thoại (không bắt buộc)</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phone_number"
                    autoComplete="tel"
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    disabled={isSubmitting}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="register-password">
                  <Form.Label>Mật khẩu</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    required
                    disabled={isSubmitting}
                  />
                  <Form.Text>Mật khẩu tối thiểu 8 ký tự.</Form.Text>
                </Form.Group>

                <Form.Group className="mb-4" controlId="register-confirm">
                  <Form.Label>Xác nhận mật khẩu</Form.Label>
                  <Form.Control
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    minLength={8}
                    required
                    disabled={isSubmitting}
                  />
                </Form.Group>

                <Button type="submit" className="w-100" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Spinner
                        size="sm"
                        animation="border"
                        className="me-2"
                        aria-hidden="true"
                      />
                      Đang tạo tài khoản…
                    </>
                  ) : (
                    'Đăng ký'
                  )}
                </Button>
              </Form>

              <p className="text-center mt-4 mb-0">
                Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}
