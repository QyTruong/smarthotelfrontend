import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from 'react'
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Container,
  Form,
  Row,
  Spinner,
} from 'react-bootstrap'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAsyncData } from '../hooks/useAsyncData'
import { useAuth } from '../contexts/useAuth'
import { getApiErrorMessage } from '../services/apiError'
import {
  addBookingService,
  createBooking,
} from '../services/bookingService'
import { listRoomCategories, listRooms } from '../services/roomService'
import { listServices } from '../services/serviceService'
import type { RoomSearchParams, Service } from '../types/hotel'
import {
  formatCurrency,
  formatDate,
  nightsBetween,
  toDateInputValue,
} from '../utils/format'

interface ServiceSelection {
  service: Service
  quantity: number
}

type Step = 1 | 2

function defaultDates(): { start: string; end: string } {
  const now = new Date()
  const start = new Date(now.getTime() + 86_400_000)
  const end = new Date(now.getTime() + 2 * 86_400_000)
  return { start: toDateInputValue(start), end: toDateInputValue(end) }
}

export default function CreateBookingPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialDates = defaultDates()
  const [step, setStep] = useState<Step>(1)
  const [startDate, setStartDate] = useState(initialDates.start)
  const [endDate, setEndDate] = useState(initialDates.end)
  const [capacity, setCapacity] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')
  const [selectedRoomIds, setSelectedRoomIds] = useState<number[]>([])
  const [serviceSelections, setServiceSelections] = useState<
    Record<number, ServiceSelection>
  >({})
  const [serviceKeyword, setServiceKeyword] = useState('')
  const [serviceQuery, setServiceQuery] = useState('')
  const [servicePage, setServicePage] = useState(1)
  const [createdBookingId, setCreatedBookingId] = useState<number | null>(null)
  const [addedServiceIds, setAddedServiceIds] = useState<number[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const loadCategories = useCallback(() => listRoomCategories(), [])
  const categories = useAsyncData(loadCategories, [])

  const loadRooms = useCallback(() => {
    const query: RoomSearchParams = {}
    if (startDate && endDate && endDate > startDate) {
      query.start_date = startDate
      query.end_date = endDate
    }
    if (capacity) {
      query.capacity = Number(capacity)
    }
    if (categoryId) {
      query.category_id = Number(categoryId)
    }
    return listRooms(query)
  }, [categoryId, capacity, endDate, startDate])
  const rooms = useAsyncData(loadRooms, [loadRooms])

  const loadServices = useCallback(
    () =>
      listServices({
        kw: serviceQuery || undefined,
        page: servicePage,
      }),
    [servicePage, serviceQuery],
  )
  const services = useAsyncData(loadServices, [loadServices])

  useEffect(() => {
    const requestedRoomId = Number(searchParams.get('roomId'))
    if (
      Number.isNaN(requestedRoomId) ||
      !rooms.data?.results.some((room) => room.id === requestedRoomId)
    ) {
      return
    }

    setSelectedRoomIds((current) =>
      current.includes(requestedRoomId)
        ? current
        : [...current, requestedRoomId],
    )
  }, [rooms.data, searchParams])

  const nights =
    startDate && endDate && endDate > startDate
      ? nightsBetween(startDate, endDate)
      : 0

  const availableRooms = rooms.data?.results ?? []
  const selectedRooms = availableRooms.filter((room) =>
    selectedRoomIds.includes(room.id),
  )
  const roomsTotal = selectedRooms.reduce(
    (total, room) => total + Number(room.price) * nights,
    0,
  )

  const selectedServices = Object.values(serviceSelections)
  const servicesTotal = selectedServices.reduce(
    (total, entry) => total + Number(entry.service.price) * entry.quantity,
    0,
  )
  const estimatedTotal = roomsTotal + servicesTotal

  function toggleRoom(roomId: number) {
    setSelectedRoomIds((current) =>
      current.includes(roomId)
        ? current.filter((id) => id !== roomId)
        : [...current, roomId],
    )
  }

  function toggleService(service: Service) {
    setServiceSelections((current) => {
      if (current[service.id]) {
        const next = { ...current }
        delete next[service.id]
        return next
      }
      return { ...current, [service.id]: { service, quantity: 1 } }
    })
  }

  function changeQuantity(serviceId: number, delta: number) {
    setServiceSelections((current) => {
      const entry = current[serviceId]
      if (!entry) {
        return current
      }
      const quantity = Math.min(99, Math.max(1, entry.quantity + delta))
      return { ...current, [serviceId]: { ...entry, quantity } }
    })
  }

  function handleServiceSearch() {
    setServicePage(1)
    setServiceQuery(serviceKeyword.trim())
  }

  function goToServices() {
    setError(null)

    if (!startDate || !endDate || endDate <= startDate) {
      setError('Ngày trả phòng phải sau ngày nhận phòng.')
      return
    }

    if (selectedRoomIds.length === 0) {
      setError('Vui lòng chọn ít nhất một phòng.')
      return
    }

    setStep(2)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goToRooms() {
    setError(null)
    setStep(1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!startDate || !endDate || endDate <= startDate) {
      setError('Ngày trả phòng phải sau ngày nhận phòng.')
      return
    }

    if (createdBookingId === null && selectedRoomIds.length === 0) {
      setError('Vui lòng chọn ít nhất một phòng.')
      return
    }

    setIsSubmitting(true)
    try {
      let bookingId = createdBookingId
      if (bookingId === null) {
        const created = await createBooking({
          room_ids: selectedRoomIds,
          start_date: startDate,
          end_date: endDate,
          special_requests: specialRequests.trim() || undefined,
        })
        bookingId = created.id
        setCreatedBookingId(bookingId)
      }

      const pending = selectedServices.filter(
        (entry) => !addedServiceIds.includes(entry.service.id),
      )
      for (const entry of pending) {
        await addBookingService(bookingId, {
          service_id: entry.service.id,
          quantity: entry.quantity,
        })
        setAddedServiceIds((current) => [...current, entry.service.id])
      }

      navigate('/bookings', { replace: true })
    } catch (cause) {
      setError(
        getApiErrorMessage(
          cause,
          createdBookingId !== null
            ? 'Không thể thêm dịch vụ vào booking.'
            : 'Không thể tạo booking.',
        ),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Container className="pb-5">
      <div className="mb-4">
        <p className="text-primary fw-semibold mb-2">KHÁCH HÀNG</p>
        <h1 className="h2 mb-2">Đặt phòng &amp; dịch vụ</h1>
        <p className="text-body-secondary mb-0">
          Hoàn tất hai bước: chọn phòng, sau đó thêm dịch vụ và xác nhận booking
          cuối cùng.
        </p>
      </div>

      <ol className="list-unstyled d-flex flex-wrap align-items-center gap-3 mb-4">
        <li className="d-flex align-items-center gap-2">
          <span
            className={`badge rounded-pill ${
              step === 1 ? 'bg-primary' : 'bg-success'
            }`}
          >
            1
          </span>
          <span
            className={
              step === 1 ? 'fw-semibold' : 'text-body-secondary fw-semibold'
            }
          >
            Chọn phòng
          </span>
        </li>
        <li className="text-body-secondary" aria-hidden="true">
          →
        </li>
        <li className="d-flex align-items-center gap-2">
          <span
            className={`badge rounded-pill ${
              step === 2 ? 'bg-primary' : 'bg-secondary'
            }`}
          >
            2
          </span>
          <span
            className={
              step === 2 ? 'fw-semibold' : 'text-body-secondary fw-semibold'
            }
          >
            Chọn dịch vụ &amp; xác nhận
          </span>
        </li>
      </ol>

      {error && (
        <Alert variant="danger" role="alert">
          {error}
        </Alert>
      )}
      {createdBookingId !== null && (
        <Alert variant="info" role="status">
          Booking #{createdBookingId} đã được tạo. Xác nhận lại để hoàn tất thêm
          dịch vụ.
        </Alert>
      )}

      {step === 1 ? (
        <>
          <Card className="shadow-sm mb-4">
            <Card.Body>
              <Row className="g-3">
                <Col md={6} lg={3}>
                  <Form.Group controlId="booking-start">
                    <Form.Label>Nhận phòng</Form.Label>
                    <Form.Control
                      type="date"
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6} lg={3}>
                  <Form.Group controlId="booking-end">
                    <Form.Label>Trả phòng</Form.Label>
                    <Form.Control
                      type="date"
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6} lg={2}>
                  <Form.Group controlId="booking-capacity">
                    <Form.Label>Số khách</Form.Label>
                    <Form.Control
                      type="number"
                      min={1}
                      value={capacity}
                      onChange={(event) => setCapacity(event.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col md={6} lg={2}>
                  <Form.Group controlId="booking-category">
                    <Form.Label>Hạng phòng</Form.Label>
                    <Form.Select
                      value={categoryId}
                      onChange={(event) => setCategoryId(event.target.value)}
                    >
                      <option value="">Tất cả</option>
                      {(categories.data ?? []).map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col lg={2} className="d-flex align-items-end">
                  <div className="small text-body-secondary">
                    {nights > 0 ? `${nights} đêm lưu trú` : 'Chọn ngày hợp lệ'}
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <section className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 mb-0">Phòng còn trống</h2>
              <span className="small text-body-secondary">
                Đã chọn {selectedRoomIds.length} phòng
              </span>
            </div>

            {rooms.loading && (
              <div className="py-4 text-center" role="status">
                <Spinner animation="border" aria-hidden="true" />
              </div>
            )}
            {rooms.error && (
              <Alert variant="danger" role="alert">
                {rooms.error}
              </Alert>
            )}

            {!rooms.loading && !rooms.error && availableRooms.length === 0 && (
              <Alert variant="info">
                Không có phòng trống phù hợp. Hãy thử đổi ngày hoặc điều kiện
                lọc.
              </Alert>
            )}

            <Row className="g-3">
              {availableRooms.map((room) => {
                const checked = selectedRoomIds.includes(room.id)
                return (
                  <Col key={room.id} xs={12} md={6} lg={4}>
                    <Card
                      className={checked ? 'border-primary h-100' : 'h-100'}
                    >
                      <Card.Body>
                        <Form.Check
                          type="checkbox"
                          id={`room-${room.id}`}
                          checked={checked}
                          onChange={() => toggleRoom(room.id)}
                          label={
                            <span className="fw-semibold">{room.name}</span>
                          }
                        />
                        <div className="small text-body-secondary mt-2">
                          {room.room_category?.name ?? 'Chưa phân loại'} ·{' '}
                          {room.capacity} khách
                        </div>
                        <div className="mt-2">
                          {formatCurrency(room.price)} / đêm
                        </div>
                        {room.description && (
                          <div className="small text-body-secondary mt-2">
                            {room.description}
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  </Col>
                )
              })}
            </Row>
          </section>

          <Card className="shadow-sm">
            <Card.Body>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <div className="small text-body-secondary">
                    {selectedRoomIds.length} phòng · {nights} đêm
                  </div>
                  <div className="h5 mb-0">
                    Tạm tính: {formatCurrency(roomsTotal)}
                  </div>
                </div>
                <Button type="button" onClick={goToServices}>
                  Tiếp tục chọn dịch vụ
                </Button>
              </div>
            </Card.Body>
          </Card>
        </>
      ) : (
        <Form onSubmit={(event) => void handleSubmit(event)}>
          <Card className="shadow-sm mb-4">
            <Card.Body>
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                <div>
                  <h2 className="h6 mb-2">Kỳ lưu trú &amp; phòng đã chọn</h2>
                  <div className="small text-body-secondary">
                    {formatDate(startDate)} → {formatDate(endDate)} ·{' '}
                    {nights} đêm · {selectedRooms.length} phòng
                  </div>
                  <ul className="list-unstyled small mb-0 mt-2">
                    {selectedRooms.map((room) => (
                      <li key={room.id}>
                        {room.name} · {formatCurrency(room.price)}/đêm
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="text-end">
                  <div className="small text-body-secondary">Tiền phòng</div>
                  <div className="h5 mb-2">{formatCurrency(roomsTotal)}</div>
                  <Button
                    type="button"
                    variant="outline-secondary"
                    size="sm"
                    onClick={goToRooms}
                  >
                    Thay đổi phòng
                  </Button>
                </div>
              </div>
            </Card.Body>
          </Card>

          <Row className="g-4">
            <Col lg={8}>
              <section>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                  <div>
                    <h2 className="h5 mb-1">Dịch vụ bổ sung</h2>
                    <p className="small text-body-secondary mb-0">
                      Thêm dịch vụ tiện ích cho kỳ nghỉ của bạn. Có thể bỏ trống.
                    </p>
                  </div>
                  <div className="d-flex gap-2" role="search">
                    <Form.Control
                      type="search"
                      size="sm"
                      value={serviceKeyword}
                      onChange={(event) =>
                        setServiceKeyword(event.target.value)
                      }
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault()
                          handleServiceSearch()
                        }
                      }}
                      placeholder="Tìm dịch vụ…"
                      aria-label="Tìm dịch vụ"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-secondary"
                      onClick={handleServiceSearch}
                    >
                      Tìm
                    </Button>
                  </div>
                </div>

                {services.loading && (
                  <div className="py-4 text-center" role="status">
                    <Spinner animation="border" aria-hidden="true" />
                  </div>
                )}
                {services.error && (
                  <Alert variant="danger" role="alert">
                    {services.error}
                  </Alert>
                )}

                {!services.loading &&
                  !services.error &&
                  (services.data?.results.length ?? 0) === 0 && (
                    <Alert variant="info">Không tìm thấy dịch vụ phù hợp.</Alert>
                  )}

                <Row className="g-3">
                  {(services.data?.results ?? []).map((service) => {
                    const entry = serviceSelections[service.id]
                    return (
                      <Col key={service.id} xs={12} md={6}>
                        <Card
                          className={entry ? 'border-primary h-100' : 'h-100'}
                        >
                          <Card.Body className="d-flex flex-column">
                            <div className="d-flex justify-content-between align-items-start gap-2">
                              <Card.Title as="h3" className="h6 mb-1">
                                {service.name}
                              </Card.Title>
                              <Badge bg="light" text="dark">
                                {service.service_category?.name ?? 'Dịch vụ'}
                              </Badge>
                            </div>
                            {service.description && (
                              <Card.Text className="small text-body-secondary mt-2 flex-grow-1">
                                {service.description}
                              </Card.Text>
                            )}
                            <div className="d-flex justify-content-between align-items-center mt-3">
                              <span className="fw-semibold">
                                {formatCurrency(service.price)}
                              </span>
                              {entry ? (
                                <div className="d-flex align-items-center gap-1">
                                  <Button
                                    size="sm"
                                    variant="outline-secondary"
                                    aria-label={`Giảm số lượng ${service.name}`}
                                    disabled={entry.quantity <= 1}
                                    onClick={() =>
                                      changeQuantity(service.id, -1)
                                    }
                                  >
                                    −
                                  </Button>
                                  <span
                                    className="px-2 fw-semibold"
                                    style={{ minWidth: 28, textAlign: 'center' }}
                                  >
                                    {entry.quantity}
                                  </span>
                                  <Button
                                    size="sm"
                                    variant="outline-secondary"
                                    aria-label={`Tăng số lượng ${service.name}`}
                                    onClick={() =>
                                      changeQuantity(service.id, 1)
                                    }
                                  >
                                    +
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="link"
                                    className="text-danger text-decoration-none"
                                    onClick={() => toggleService(service)}
                                  >
                                    Bỏ
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline-primary"
                                  onClick={() => toggleService(service)}
                                >
                                  Thêm dịch vụ
                                </Button>
                              )}
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    )
                  })}
                </Row>

                {services.data && services.data.count > 0 && (
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="small text-body-secondary">
                      {services.data.count} dịch vụ
                    </span>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        disabled={!services.data.previous}
                        onClick={() =>
                          setServicePage((current) => Math.max(1, current - 1))
                        }
                      >
                        Trang trước
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        disabled={!services.data.next}
                        onClick={() =>
                          setServicePage((current) => current + 1)
                        }
                      >
                        Trang sau
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </Col>

            <Col lg={4}>
              <Card
                className="shadow-sm"
                style={{ position: 'sticky', top: '1rem' }}
              >
                <Card.Header className="bg-white">
                  <span className="fw-semibold">Xác nhận booking</span>
                </Card.Header>
                <Card.Body>
                  <Form.Group
                    controlId="booking-special-requests"
                    className="mb-3"
                  >
                    <Form.Label>Yêu cầu đặc biệt</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={specialRequests}
                      onChange={(event) =>
                        setSpecialRequests(event.target.value)
                      }
                      placeholder="Ví dụ: phòng tầng cao, giường phụ…"
                    />
                  </Form.Group>

                  <div className="small text-body-secondary mb-2">
                    Dịch vụ đã chọn ({selectedServices.length})
                  </div>
                  {selectedServices.length === 0 ? (
                    <p className="small text-body-secondary fst-italic">
                      Chưa chọn dịch vụ.
                    </p>
                  ) : (
                    <ul className="list-unstyled small mb-0">
                      {selectedServices.map((entry) => (
                        <li
                          key={entry.service.id}
                          className="d-flex justify-content-between gap-2 mb-1"
                        >
                          <span className="text-truncate">
                            {entry.service.name} × {entry.quantity}
                          </span>
                          <span className="d-flex align-items-center gap-2 text-nowrap">
                            {formatCurrency(
                              Number(entry.service.price) * entry.quantity,
                            )}
                            <button
                              type="button"
                              className="btn btn-link btn-sm p-0 text-danger text-decoration-none"
                              aria-label={`Bỏ ${entry.service.name}`}
                              onClick={() => toggleService(entry.service)}
                            >
                              ×
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <hr />

                  <div className="d-flex justify-content-between small text-body-secondary">
                    <span>Tiền phòng</span>
                    <span>{formatCurrency(roomsTotal)}</span>
                  </div>
                  <div className="d-flex justify-content-between small text-body-secondary mb-2">
                    <span>Tiền dịch vụ</span>
                    <span>{formatCurrency(servicesTotal)}</span>
                  </div>
                  <div className="d-flex justify-content-between h5 mb-0">
                    <span>Tạm tính</span>
                    <span>{formatCurrency(estimatedTotal)}</span>
                  </div>

                  <Button
                    type="submit"
                    className="w-100 mt-3"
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
                        Đang xử lý…
                      </>
                    ) : (
                      'Hoàn tất đặt phòng'
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="link"
                    className="w-100 mt-1 text-decoration-none"
                    onClick={goToRooms}
                  >
                    ← Quay lại chọn phòng
                  </Button>

                  {session && (
                    <div className="small text-body-secondary mt-2 text-center">
                      Booking sẽ được tạo cho tài khoản{' '}
                      {session.user.username}.
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Form>
      )}
    </Container>
  )
}
