import { useCallback, useState } from 'react'
import {
  Alert,
  Container,
  Form,
  Spinner,
  Table,
} from 'react-bootstrap'
import { useAsyncData } from '../hooks/useAsyncData'
import { getApiErrorMessage } from '../services/apiError'
import { listRooms, updateRoomStatus } from '../services/roomService'
import {
  ROOM_STATUSES,
  type RoomStatus,
} from '../types/hotel'
import { roomStatusLabels } from '../utils/format'

export default function HousekeepingRoomsPage() {
  const [page, setPage] = useState(1)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const loadRooms = useCallback(() => listRooms({ page }), [page])
  const rooms = useAsyncData(loadRooms, [loadRooms])

  async function handleStatusChange(roomId: number, status: RoomStatus) {
    setActionError(null)
    setBusyId(roomId)
    try {
      await updateRoomStatus(roomId, status)
      rooms.reload()
    } catch (cause) {
      setActionError(
        getApiErrorMessage(cause, 'Không thể cập nhật trạng thái phòng.'),
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Container className="pb-5">
      <div className="mb-4">
        <p className="text-primary fw-semibold mb-2">BUỒNG PHÒNG</p>
        <h1 className="h2 mb-2">Trạng thái phòng</h1>
        <p className="text-body-secondary mb-0">
          Cập nhật trạng thái phòng trong quá trình dọn dẹp và bảo trì.
        </p>
      </div>

      {actionError && (
        <Alert variant="danger" role="alert">
          {actionError}
        </Alert>
      )}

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

      {!rooms.loading && !rooms.error && rooms.data && (
        <>
          <div className="table-responsive">
            <Table hover bordered className="align-middle bg-white">
              <thead className="table-light">
                <tr>
                  <th>Phòng</th>
                  <th>Hạng phòng</th>
                  <th className="text-center">Sức chứa</th>
                  <th style={{ minWidth: 200 }}>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {rooms.data.results.map((room) => (
                  <tr key={room.id}>
                    <td className="fw-medium">{room.name}</td>
                    <td>{room.room_category?.name ?? '—'}</td>
                    <td className="text-center">{room.capacity}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Form.Select
                          value={room.status}
                          disabled={busyId === room.id}
                          onChange={(event) =>
                            void handleStatusChange(
                              room.id,
                              event.target.value as RoomStatus,
                            )
                          }
                          aria-label={`Trạng thái phòng ${room.name}`}
                        >
                          {ROOM_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {roomStatusLabels[status]}
                            </option>
                          ))}
                        </Form.Select>
                        {busyId === room.id && (
                          <Spinner
                            animation="border"
                            size="sm"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="small text-body-secondary">
              Tổng cộng {rooms.data.count} phòng
            </span>
            <div className="d-flex gap-2">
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
          </div>
        </>
      )}
    </Container>
  )
}
