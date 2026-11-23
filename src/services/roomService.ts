import { apiClient } from './apiClient'
import type {
  Paginated,
  Room,
  RoomCategory,
  RoomSearchParams,
  RoomStatus,
} from '../types/hotel'

export async function listRooms(
  params: RoomSearchParams = {},
): Promise<Paginated<Room>> {
  const { data } = await apiClient.get<Paginated<Room>>('/rooms/', { params })
  return data
}

export async function getRoom(id: number): Promise<Room> {
  const { data } = await apiClient.get<Room>(`/rooms/${id}/`)
  return data
}

export async function listRoomCategories(): Promise<RoomCategory[]> {
  const { data } = await apiClient.get<RoomCategory[]>('/room-categories/')
  return data
}

export async function updateRoomStatus(
  id: number,
  status: RoomStatus,
): Promise<Room> {
  const { data } = await apiClient.patch<Room>(`/rooms/${id}/status/`, {
    status,
  })
  return data
}
