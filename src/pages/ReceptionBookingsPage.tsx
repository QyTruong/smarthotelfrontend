import { useCallback, useState } from 'react'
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
import { useAsyncData } from '../hooks/useAsyncData'
import { getApiErrorMessage } from '../services/apiError'
import {
  checkInOut,
  listBookings,
  updateBookingStatus,
} from '../services/bookingService'
import { StatusBadge } from '../components/StatusBadge'
import {
  BOOKING_STATUSES,
  type BookingStatus,
  type CheckInOutAction,
} from '../types/hotel'
import {
  bookingStatusLabels,
  bookingStatusVariant,
  formatCurrency,
  formatDate,
  formatDateTime,
} from '../utils/format'

export default function ReceptionBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<'' | BookingStatus>('')
  const [page, setPage] = useState(1)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const loadBookings = useCallback(
    () => listBookings({ status: statusFilter || undefined, page }),
    [page, statusFilter],
  )
  const bookings = useAsyncData(loadBookings, [loadBookings])

  function handleStatusFilter(value: string) {
    setPage(1)
    setStatusFilter(
      BOOKING_STATUSES.includes(value as BookingStatus)
        ? (value as BookingStatus)
        : '',
    )
  }

  async function handleStatusChange(
    bookingId: number,
    status: BookingStatus,
  ) {
    setActionError(null)
    setBusyKey(`status-${bookingId}`)
    try {
      await updateBookingStatus(bookingId, status)
      bookings.reload()
    } catch (cause) {
      setActionError(getApiErrorMessage(cause, 'Không thể cập nhật booking.'))
    } finally {
      setBusyKey(null)
    }
  }

  async function handleCheckInOut(
    bookingRoomId: number,
    action: CheckInOutAction,
  ) {
    setActionError(null)
    setBusyKey(`room-${bookingRoomId}`)
    try {
      await checkInOut(bookingRoomId, action)
      bookings.reload()
    } catch (cause) {
      setActionError(
        getApiErrorMessage(cause, 'Không thể thực hiện check-in/check-out.'),
      )
    } finally {
      setBusyKey(null)
    }
  }

  return (
    <Container className="pb-5">
      <div className="mb-4">
        <p className="text-primary fw-semibold mb-2">LỄ TÂN</p>
        <h1 className="h2 mb-2">Quản lý booking</h1>
        <p className="text-body-secondary mb-0">
          Xác nhận booking, thực hiện check-in/check-out và theo dõi toàn bộ
          lịch sử đặt phòng.
        </p>
      </div>

      <Row className="g-2 mb-3">
        <Col xs={12} md={4} lg={3}>
          <Form.Select
            value={statusFilter}
            onChange={(event) => handleStatusFilter(event.target.value)}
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

      {actionError && (
        <Alert variant="danger" role="alert">
          {actionError}
        </Alert>
      )}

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
            <Alert variant="info">Không có booking nào phù hợp.</Alert>
          ) : (
            <Row className="g-3">
              {bookings.data.results.map((booking) => {
                const statusBusy = busyKey === `status-${booking.id}`
                return (
                  <Col key={booking.id} xs={12}>
                    <Card className="shadow-sm">
                      <Card.Header className="d-flex flex-wrap justify-content-between align-items-center gap-2 bg-white">
                        <div>
                          <span className="fw-semibold">
                            Booking #{booking.id}
                          </span>
                          <span className="text-body-secondary small ms-2">
                            Khách hàng #{booking.user} ·{' '}
                            {formatDateTime(booking.created_at)}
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
                            <h3 className="h6">Phòng</h3>
                            <ul className="list-unstyled mb-0">
                              {booking.booking_rooms.map((item) => {
                                const roomBusy =
                                  busyKey === `room-${item.id}`
                                return (
                                  <li
                                    key={item.id}
                                    className="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom py-2"
                                  >
                                    <div>
                                      <div className="fw-medium">
                                        {item.room_name}
                                      </div>
                                      <div className="small text-body-secondary">
                                        {formatDate(item.start_date)} →{' '}
                                        {formatDate(item.end_date)}
                                      </div>
                                      <div className="small text-body-secondary">
                                        Nhận: {formatDateTime(item.check_in)} ·
                                        Trả: {formatDateTime(item.check_out)}
                                      </div>
                                    </div>
                                    <div className="d-flex gap-2">
                                      {!item.check_in && (
                                        <Button
                                          size="sm"
                                          variant="primary"
                                          disabled={roomBusy}
                                          onClick={() =>
                                            void handleCheckInOut(
                                              item.id,
                                              'check_in',
                                            )
                                          }
                                        >
                                          Check-in
                                        </Button>
                                      )}
                                      {item.check_in && !item.check_out && (
                                        <Button
                                          size="sm"
                                          variant="success"
                                          disabled={roomBusy}
                                          onClick={() =>
                                            void handleCheckInOut(
                                              item.id,
                                              'check_out',
                                            )
                                          }
                                        >
                                          Check-out
                                        </Button>
                                      )}
                                      {item.check_in && item.check_out && (
                                        <span className="small text-success">
                                          Đã trả phòng
                                        </span>
                                      )}
                                    </div>
                                  </li>
                                )
                              })}
                            </ul>
                          </Col>
                          <Col lg={5}>
                            <h3 className="h6">Trạng thái booking</h3>
                            <Form.Select
                              value={booking.status}
                              disabled={statusBusy}
                              onChange={(event) =>
                                void handleStatusChange(
                                  booking.id,
                                  event.target.value as BookingStatus,
                                )
                              }
                              aria-label={`Cập nhật trạng thái booking ${booking.id}`}
                            >
                              {BOOKING_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {bookingStatusLabels[status]}
                                </option>
                              ))}
                            </Form.Select>
                            {statusBusy && (
                              <div className="small text-body-secondary mt-2">
                                Đang lưu…
                              </div>
                            )}

                            <h3 className="h6 mt-3">Dịch vụ</h3>
                            {booking.booking_services.length === 0 ? (
                              <p className="small text-body-secondary mb-0">
                                Chưa có dịch vụ.
                              </p>
                            ) : (
                              <ul className="list-unstyled small mb-0">
                                {booking.booking_services.map((item) => (
                                  <li key={item.id}>
                                    {item.service_name} × {item.quantity} ·{' '}
                                    {formatCurrency(item.unit_price)}
                                  </li>
                                ))}
                              </ul>
                            )}

                            <hr />
                            <div className="d-flex justify-content-between">
                              <span className="text-body-secondary">
                                Tổng tiền
                              </span>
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
                )
              })}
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
