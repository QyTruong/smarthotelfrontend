import { Alert, Card, Container } from 'react-bootstrap'

interface AccessPageProps {
  title: string
  description: string
  roleName: string
}

export function AccessPage({
  title,
  description,
  roleName,
}: AccessPageProps) {
  return (
    <Container className="pb-5">
      <div className="mb-4">
        <p className="text-primary fw-semibold mb-2">{roleName.toUpperCase()}</p>
        <h1 className="h2">{title}</h1>
        <p className="text-body-secondary mb-0">{description}</p>
      </div>
      <Card>
        <Card.Body>
          <Card.Title as="h2" className="h5">
            Khu vực đã được bảo vệ
          </Card.Title>
          <Card.Text>
            Route này chỉ hiển thị cho đúng vai trò. Nội dung nghiệp vụ sẽ được
            bổ sung theo các đặc tả tương ứng.
          </Card.Text>
          <Alert variant="info" className="mb-0">
            Bản hiện tại không gọi API và chưa tải dữ liệu nghiệp vụ.
          </Alert>
        </Card.Body>
      </Card>
    </Container>
  )
}
