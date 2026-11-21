import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Alert, Button, Container, Spinner } from 'react-bootstrap'
import { useAuth } from '../contexts/useAuth'
import { isAllowedRole } from '../utils/accessControl'
import type { UserRole } from '../types/auth'

export function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <Container className="py-5 text-center" role="status">
        <Spinner animation="border" aria-hidden="true" />
        <span className="visually-hidden">Đang kiểm tra phiên đăng nhập</span>
      </Container>
    )
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}

export function RequireRole({ roles }: { roles: readonly UserRole[] }) {
  const { session } = useAuth()

  if (!isAllowedRole(session?.user.role, roles)) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>403 — Bạn không có quyền truy cập</Alert.Heading>
          <p className="mb-3">
            Tài khoản hiện tại không được cấp quyền cho khu vực này.
          </p>
          <Button href="/" variant="outline-secondary">
            Về trang chủ
          </Button>
        </Alert>
      </Container>
    )
  }

  return <Outlet />
}
