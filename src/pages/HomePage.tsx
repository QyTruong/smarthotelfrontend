import { useCallback, useState, type FormEvent } from 'react'
import {
  Button,
  Card,
  Col,
  Container,
  Form,
  Row,
} from 'react-bootstrap'
import { useAsyncData } from '../hooks/useAsyncData'
import { listRoomCategories, listRooms } from '../services/roomService'
import type { RoomSearchParams } from '../types/hotel'
import { AsyncError, LoadingBlock, RoomCard } from '../components/RoomCard'

interface SearchFormState {
  startDate: string
  endDate: string
  capacity: string
  categoryId: string
  minPrice: string
  maxPrice: string
}

const emptySearch: SearchFormState = {
  startDate: '',
  endDate: '',
  capacity: '',
  categoryId: '',
  minPrice: '',
  maxPrice: '',
}

function toQuery(form: SearchFormState): RoomSearchParams {
  const query: RoomSearchParams = {}
  if (form.startDate && form.endDate) {
    query.start_date = form.startDate
    query.end_date = form.endDate
  }
  if (form.capacity) {
    query.capacity = Number(form.capacity)
  }
  if (form.categoryId) {
    query.category_id = Number(form.categoryId)
  }
  if (form.minPrice) {
    query.min_price = Number(form.minPrice)
  }
  if (form.maxPrice) {
    query.max_price = Number(form.maxPrice)
  }
  return query
}

export default function HomePage() {
  const [form, setForm] = useState<SearchFormState>(emptySearch)
  const [query, setQuery] = useState<RoomSearchParams>({})
  const [page, setPage] = useState(1)
  const [formError, setFormError] = useState<string | null>(null)

  const loadCategories = useCallback(() => listRoomCategories(), [])
  const categories = useAsyncData(loadCategories, [])

  const loadRooms = useCallback(
    () => listRooms({ ...query, page }),
    [page, query],
  )
  const rooms = useAsyncData(loadRooms, [loadRooms])

  function updateField<K extends keyof SearchFormState>(
    key: K,
    value: SearchFormState[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    if (form.startDate && form.endDate && form.endDate <= form.startDate) {
      setFormError('Ngày trả phòng phải sau ngày nhận phòng.')
      return
    }

    setPage(1)
    setQuery(toQuery(form))
  }

  function handleReset() {
    setForm(emptySearch)
    setFormError(null)
    setPage(1)
    setQuery({})
  }

  return (
    <Container className="pb-5">
      <Row className="align-items-center g-4 py-4 py-lg-5">
        <Col lg={12}>
          <p className="text-primary fw-semibold mb-2">
            SMART HOTEL MANAGEMENT
          </p>
          <h1 className="display-5 fw-semibold">
            Chào mừng đến với SmartHotel
          </h1>
          <p className="lead text-body-secondary mb-0">
            Tìm phòng trống theo ngày lưu trú, sức chứa và mức giá. Đăng nhập để
            đặt phòng và theo dõi lịch sử.
          </p>
        </Col>
      </Row>

      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Card.Title as="h2" className="h5 mb-3">
            Tìm kiếm phòng
          </Card.Title>
          <Form onSubmit={handleSubmit}>
            <Row className="g-3">
              <Col md={6} lg={3}>
                <Form.Group controlId="search-start">
                  <Form.Label>Nhận phòng</Form.Label>
                  <Form.Control
                    type="date"
                    value={form.startDate}
                    onChange={(event) =>
                      updateField('startDate', event.target.value)
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={6} lg={3}>
                <Form.Group controlId="search-end">
                  <Form.Label>Trả phòng</Form.Label>
                  <Form.Control
                    type="date"
                    value={form.endDate}
                    onChange={(event) =>
                      updateField('endDate', event.target.value)
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={6} lg={2}>
                <Form.Group controlId="search-capacity">
                  <Form.Label>Số khách</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    value={form.capacity}
                    onChange={(event) =>
                      updateField('capacity', event.target.value)
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={6} lg={2}>
                <Form.Group controlId="search-category">
                  <Form.Label>Hạng phòng</Form.Label>
                  <Form.Select
                    value={form.categoryId}
                    onChange={(event) =>
                      updateField('categoryId', event.target.value)
                    }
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
              <Col md={6} lg={1}>
                <Form.Group controlId="search-min-price">
                  <Form.Label>Giá từ</Form.Label>
                  <Form.Control
                    type="number"
                    min={0}
                    value={form.minPrice}
                    onChange={(event) =>
                      updateField('minPrice', event.target.value)
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={6} lg={1}>
                <Form.Group controlId="search-max-price">
                  <Form.Label>Giá đến</Form.Label>
                  <Form.Control
                    type="number"
                    min={0}
                    value={form.maxPrice}
                    onChange={(event) =>
                      updateField('maxPrice', event.target.value)
                    }
                  />
                </Form.Group>
              </Col>
            </Row>

            {formError && (
              <div className="text-danger small mt-2" role="alert">
                {formError}
              </div>
            )}

            <div className="d-flex gap-2 mt-3">
              <Button type="submit">Tìm phòng</Button>
              <Button variant="outline-secondary" onClick={handleReset}>
                Đặt lại
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h4 mb-0">Phòng khả dụng</h2>
        {rooms.data && (
          <span className="text-body-secondary small">
            {rooms.data.count} phòng
          </span>
        )}
      </div>

      {rooms.loading && <LoadingBlock label="Đang tải danh sách phòng…" />}
      {rooms.error && <AsyncError message={rooms.error} />}

      {!rooms.loading && !rooms.error && rooms.data && (
        <>
          {rooms.data.results.length === 0 ? (
            <div className="text-center text-body-secondary py-5">
              Không tìm thấy phòng phù hợp với điều kiện tìm kiếm.
            </div>
          ) : (
            <Row className="g-4">
              {rooms.data.results.map((room) => (
                <Col key={room.id} xs={12} md={6} lg={4}>
                  <RoomCard
                    room={room}
                    bookingPath={`/bookings/new?roomId=${room.id}`}
                  />
                </Col>
              ))}
            </Row>
          )}
        </>
      )}

      {rooms.data && rooms.data.count > rooms.data.results.length && (
        <div className="d-flex justify-content-end align-items-center gap-2 mt-4">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={!rooms.data.previous}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Trang trước
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={!rooms.data.next}
            onClick={() => setPage((current) => current + 1)}
          >
            Trang sau
          </button>
        </div>
      )}
    </Container>
  )
}
