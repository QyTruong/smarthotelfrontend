import { useCallback, useState } from 'react'
import {
  Alert,
  Card,
  Col,
  Container,
  Form,
  Row,
  Spinner,
  Table,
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
  formatDateTime,
} from '../utils/format'

export default function AccountingPage() {
  const [statusFilter, setStatusFilter] = useState<'' | BookingStatus>('')
  const [page, setPage] = useState(1)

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

  const results = bookings.data?.results ?? []
  const pageRevenue = results.reduce(
    (total, booking) => total + Number(booking.total_amount || 0),
    0,
  )
  const paidCount = results.filter(
    (booking) => booking.status === 'CHECKED_OUT',
  ).length

  return (
    <Container className="pb-5">
      <div className="mb-4">
        <p className="text-primary fw-semibold mb-2">KẾ TOÁN</p>
        <h1 className="h2 mb-2">Báo cáo doanh thu & hóa đơn</h1>
        <p className="text-body-secondary mb-0">
          Dữ liệu chỉ đọc, tổng hợp từ các booking và tổng tiền tương ứng.
        </p>
      </div>

      <Row className="g-3 mb-4">
        <Col xs={12} md={4}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <div className="small text-body-secondary">
                Doanh thu (trang hiện tại)
              </div>
              <div className="h4 mb-0">{formatCurrency(pageRevenue)}</div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={4}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <div className="small text-body-secondary">
                Booking đã trả phòng
              </div>
              <div className="h4 mb-0">{paidCount}</div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={4}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <div className="small text-body-secondary">
                Tổng số booking
              </div>
              <div className="h4 mb-0">{bookings.data?.count ?? 0}</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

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
          <div className="table-responsive">
            <Table hover bordered className="align-middle bg-white">
              <thead className="table-light">
                <tr>
                  <th>Mã booking</th>
                  <th>Khách hàng</th>
                  <th>Ngày tạo</th>
                  <th>Trạng thái</th>
                  <th className="text-end">Tổng tiền</th>
                </tr>
              </thead>
              <tbody>
                {results.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-body-secondary">
                      Không có dữ liệu.
                    </td>
                  </tr>
                ) : (
                  results.map((booking) => (
                    <tr key={booking.id}>
                      <td className="fw-medium">#{booking.id}</td>
                      <td>Khách hàng #{booking.user}</td>
                      <td>{formatDateTime(booking.created_at)}</td>
                      <td>
                        <StatusBadge
                          label={bookingStatusLabels[booking.status]}
                          variant={bookingStatusVariant[booking.status]}
                        />
                      </td>
                      <td className="text-end">
                        {formatCurrency(booking.total_amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="small text-body-secondary">
              Trang dữ liệu hiện tại · Tổng {bookings.data.count} booking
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
