import { Alert, Card, Col, Container, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/useAuth'

export default function HomePage() {
  const { session } = useAuth()

  return (
    <Container className="pb-5">
      <Row className="align-items-center g-4 py-4 py-lg-5">
        <Col lg={7}>
          <p className="text-primary fw-semibold mb-2">SMART HOTEL MANAGEMENT</p>
          <h1 className="display-5 fw-semibold">Chào mừng đến với SmartHotel</h1>
          <p className="lead text-body-secondary">
            Tra cứu phòng và quản lý các nghiệp vụ khách sạn theo quyền tài
            khoản của bạn.
          </p>
          <Link to="/bookings/new" className="btn btn-primary me-2">
            Bắt đầu đặt phòng
          </Link>
          {!session && (
            <Link to="/login" className="btn btn-outline-primary">
              Đăng nhập
            </Link>
          )}
        </Col>
        <Col lg={5}>
          <Card className="border-0 bg-primary-subtle">
            <Card.Body className="p-4">
              <Card.Title as="h2" className="h4">
                Tìm kiếm phòng
              </Card.Title>
              <Card.Text className="text-body-secondary">
                Tìm phòng là khu vực công khai. Luồng tìm kiếm thực tế sẽ được
                kết nối khi API phòng sẵn sàng.
              </Card.Text>
              <Alert variant="info" className="mb-0">
                Bản dựng hiện tại đang dùng dữ liệu mock và chưa gửi yêu cầu
                mạng.
              </Alert>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}
