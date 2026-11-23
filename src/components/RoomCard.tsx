import { Alert, Card, Spinner } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Room } from '../types/hotel'
import { formatCurrency } from '../utils/format'

interface RoomCardProps {
  room: Room
  bookingPath?: string
  actionLabel?: string
}

export function RoomCard({
  room,
  bookingPath,
  actionLabel = 'Đặt phòng',
}: RoomCardProps) {
  return (
    <Card className="h-100 shadow-sm">
      {room.image ? (
        <Card.Img
          variant="top"
          src={room.image}
          alt={room.name}
          style={{ height: 180, objectFit: 'cover' }}
        />
      ) : (
        <div
          className="bg-body-secondary d-flex align-items-center justify-content-center text-body-secondary"
          style={{ height: 180 }}
        >
          Chưa có ảnh
        </div>
      )}
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <div>
            <Card.Title as="h3" className="h5 mb-1">
              {room.name}
            </Card.Title>
            <div className="small text-body-secondary">
              {room.room_category?.name ?? 'Chưa phân loại'}
            </div>
          </div>
          <div className="text-end">
            <div className="fw-semibold">{formatCurrency(room.price)}</div>
            <div className="small text-body-secondary">/ đêm</div>
          </div>
        </div>

        <div className="small text-body-secondary mt-2">
          Sức chứa tối đa: {room.capacity} khách
        </div>

        {room.description && (
          <Card.Text className="small text-body-secondary mt-2 flex-grow-1">
            {room.description}
          </Card.Text>
        )}

        {bookingPath && (
          <Link to={bookingPath} className="btn btn-primary mt-3">
            {actionLabel}
          </Link>
        )}
      </Card.Body>
    </Card>
  )
}

export function AsyncError({ message }: { message: string }) {
  return (
    <Alert variant="danger" role="alert">
      {message}
    </Alert>
  )
}

export function LoadingBlock({ label = 'Đang tải dữ liệu…' }: { label?: string }) {
  return (
    <div className="py-4 text-center" role="status">
      <Spinner animation="border" aria-hidden="true" />
      <p className="mt-3 mb-0 text-body-secondary">{label}</p>
    </div>
  )
}
