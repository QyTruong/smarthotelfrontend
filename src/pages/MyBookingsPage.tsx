import { useCallback, useState } from 'react'
import {
  Alert,
  Card,
  Col,
  Container,
  Form,
  Row,
  Spinner,
} from 'react-bootstrap'
import { useAsyncData } from '../hooks/useAsyncData'
import { listBookings } from '../services/bookingService'
import { StatusBadge } from '../components/StatusBadge'
import {
  BOOKING_STATUSES,
  type BookingStatus,
} from '../types/hotel'
import {
  bookingStatusLabels,
  bookingStatusVariant,
  formatCurrency,
  formatDate,
  formatDateTime,
} from '../utils/format'

export default function MyBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<'' | BookingStatus>('')
  const [page, setPage] = useState(1)

  const loadBookings = useCallback(
    () =>
      listBookings({
        status: statusFilter || undefined,
        page,
      }),
    [page, statusFilter],
  )
  const bookings = useAsyncData(loadBookings, [loadBookings])

  function handleStatusChange(value: string) {
    setPage(1)
    setStatusFilter(
      BOOKING_STATUSES.includes(value as BookingStatus)
        ? (value as BookingStatus)
        : '',
    )
  }

  return (
    <Container className="pb-5">
      <div className="mb-4">
        <p className="text-primary fw-semibold mb-2">KHÁCH HÀNG</p>
        <h1 className="h2 mb-2">Booking của tôi</h1>
        <p className="text-body-secondary mb-0">
          Theo dõi trạng thái các booking và chi tiết phòng, dịch vụ đã đặt.
        </p>
      </div>

      <Row className="g-2 mb-3">
        <Col xs={12} md={4} lg={3}>
          <Form.Select
            value={statusFilter}
            onChange={(event) => handleStatusChange(event.target.value)}
            aria-label="Lọc theo trạng thái"
          >
            <option value="">Tất cả trạng thái</option>
            {BOOKING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {bookingStatusLabels[status]}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {bookings.loading && (
        <div className="py-4 text-center" role="status">
          <Spinner animation="border" aria-hidden="true" />
        </div>
      )}
      {bookings.error && (
        <Alert variant="danger" role="alert">
          {bookings.error}
        </Alert>
      )}

      {!bookings.loading && !bookings.error && bookings.data && (
        <>
          {bookings.data.results.length === 0 ? (
            <Alert variant="info">
              Bạn chưa có booking nào. Hãy bắt đầu bằng việc đặt phòng.
            </Alert>
          ) : (
            <Row className="g-3">
              {bookings.data.results.map((booking) => (
                <Col key={booking.id} xs={12}>
                  <Card className="shadow-sm">
                    <Card.Header className="d-flex flex-wrap justify-content-between align-items-center gap-2 bg-white">
                      <div>
                        <span className="fw-semibold">
                          Booking #{booking.id}
                        </span>
                        <span className="text-body-secondary small ms-2">
                          Tạo lúc {formatDateTime(booking.created_at)}
                        </span>
                      </div>
                      <StatusBadge
                        label={bookingStatusLabels[booking.status]}
                        variant={bookingStatusVariant[booking.status]}
                      />
                    </Card.Header>
                    <Card.Body>
                      <Row className="g-3">
                        <Col lg={7}>
                          <h3 className="h6">Phòng đã đặt</h3>
                          <ul className="list-unstyled small mb-0">
                            {booking.booking_rooms.map((item) => (
                              <li key={item.id} className="mb-2">
                                <div className="fw-medium">{item.room_name}</div>
                                <div className="text-body-secondary">
                                  {formatDate(item.start_date)} →{' '}
                                  {formatDate(item.end_date)} ·{' '}
                                  {formatCurrency(item.price_per_night)}/đêm
                                </div>
                                {(item.check_in || item.check_out) && (
                                  <div className="text-body-secondary">
                                    Nhận: {formatDateTime(item.check_in)} · Trả:{' '}
                                    {formatDateTime(item.check_out)}
                                  </div>
                                )}
                              </li>
                            ))}
                          </ul>
                        </Col>
                        <Col lg={5}>
                          <h3 className="h6">Dịch vụ</h3>
                          {booking.booking_services.length === 0 ? (
                            <p className="small text-body-secondary">
                              Chưa có dịch vụ.
                            </p>
                          ) : (
                            <ul className="list-unstyled small mb-0">
                              {booking.booking_services.map((item) => (
                                <li key={item.id} className="mb-1">
                                  {item.service_name} × {item.quantity} ·{' '}
                                  {formatCurrency(item.unit_price)}
                                </li>
                              ))}
                            </ul>
                          )}
                          <hr />
                          <div className="d-flex justify-content-between">
                            <span className="text-body-secondary">Tổng tiền</span>
                            <span className="fw-semibold">
                              {formatCurrency(booking.total_amount)}
                            </span>
                          </div>
                        </Col>
                      </Row>

                      {booking.special_requests && (
                        <Alert variant="light" className="mt-3 mb-0 small">
                          <strong>Yêu cầu đặc biệt:</strong>{' '}
                          {booking.special_requests}
                        </Alert>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}

          <div className="d-flex justify-content-between align-items-center mt-4">
            <span className="small text-body-secondary">
              Tổng cộng {bookings.data.count} booking
            </span>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                disabled={!bookings.data.previous}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Trang trước
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                disabled={!bookings.data.next}
                onClick={() => setPage((current) => current + 1)}
              >
                Trang sau
              </button>
            </div>
          </div>
        </>
      )}
    </Container>
  )
}
