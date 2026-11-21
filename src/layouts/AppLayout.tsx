import { useState } from 'react'
import {
  Alert,
  Button,
  Container,
  Nav,
  Navbar,
  Spinner,
} from 'react-bootstrap'
import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'
import { navigationItems, roleLabels } from '../utils/accessControl'

export default function AppLayout() {
  const { status, session, error, signOut } = useAuth()
  const [logoutError, setLogoutError] = useState<string | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    setIsSigningOut(true)
    setLogoutError(null)
    try {
      await signOut()
    } catch {
      setLogoutError(
        'Đã xóa phiên trên thiết bị này nhưng chưa xác nhận được phiên phía máy chủ đã kết thúc.',
      )
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <>
      <Navbar expand="lg" className="border-bottom bg-white">
        <Container>
          <Navbar.Brand as={Link} to="/" className="fw-semibold">
            SmartHotel
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-navigation" />
          <Navbar.Collapse id="main-navigation">
            <Nav className="me-auto">
              <Link className="nav-link" to="/">
                Tìm phòng
              </Link>
              {session &&
                navigationItems
                  .filter((item) => item.roles.includes(session.user.role))
                  .map((item) => (
                    <Link
                      className="nav-link"
                      to={item.path}
                      key={item.path}
                    >
                      {item.label}
                    </Link>
                  ))}
            </Nav>
            <div className="d-flex align-items-center gap-3">
              {status === 'loading' ? (
                <Spinner
                  animation="border"
                  size="sm"
                  role="status"
                  aria-label="Đang kiểm tra phiên"
                />
              ) : session ? (
                <>
                  <div className="small text-end">
                    <div className="fw-medium">{session.user.email}</div>
                    <div className="text-body-secondary">
                      {roleLabels[session.user.role]}
                    </div>
                  </div>
                  <Button
                    variant="outline-secondary"
                    onClick={() => void handleSignOut()}
                    disabled={isSigningOut}
                  >
                    {isSigningOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
                  </Button>
                </>
              ) : (
                <Link to="/login" className="btn btn-primary">
                  Đăng nhập
                </Link>
              )}
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <main className="flex-grow-1">
        <Container className="py-4">
          {error && (
            <Alert variant="warning" role="alert">
              {error}
            </Alert>
          )}
          {logoutError && (
            <Alert variant="warning" role="alert">
              {logoutError}
            </Alert>
          )}
        </Container>
        <Outlet />
      </main>

      <footer className="border-top bg-white py-3">
        <Container className="small text-body-secondary">
          SmartHotel · Hệ thống quản lý khách sạn
        </Container>
      </footer>
    </>
  )
}
