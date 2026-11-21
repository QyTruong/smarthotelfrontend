import { Container } from 'react-bootstrap'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <Container className="py-5 text-center">
      <p className="text-primary fw-semibold">404</p>
      <h1 className="h2">Không tìm thấy trang</h1>
      <p className="text-body-secondary">
        Đường dẫn này không tồn tại hoặc đã được thay đổi.
      </p>
      <Link to="/" className="btn btn-primary">
        Về trang chủ
      </Link>
    </Container>
  )
}
