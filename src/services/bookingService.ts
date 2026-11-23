import { apiClient } from './apiClient'
import type {
  AddBookingServicePayload,
  Booking,
  BookingStatus,
  CheckInOutAction,
  CreateBookingPayload,
  Paginated,
} from '../types/hotel'

export interface BookingListParams {
  status?: BookingStatus
  page?: number
}

export async function listBookings(
  params: BookingListParams = {},
): Promise<Paginated<Booking>> {
  const { data } = await apiClient.get<Paginated<Booking>>('/bookings/', {
    params,
  })
  return data
}

export async function getBooking(id: number): Promise<Booking> {
  const { data } = await apiClient.get<Booking>(`/bookings/${id}/`)
  return data
}

export async function createBooking(
  payload: CreateBookingPayload,
): Promise<{ id: number }> {
  const { data } = await apiClient.post<{ id: number }>(
    '/bookings/',
    payload,
  )
  return data
}

export async function updateBookingStatus(
  id: number,
  status: BookingStatus,
): Promise<Booking> {
  const { data } = await apiClient.patch<Booking>(`/bookings/${id}/status/`, {
    status,
  })
  return data
}

export async function addBookingService(
  id: number,
  payload: AddBookingServicePayload,
): Promise<void> {
  await apiClient.post(`/bookings/${id}/services/`, payload)
}

export async function checkInOut(
  bookingRoomId: number,
  action: CheckInOutAction,
): Promise<void> {
  await apiClient.patch(`/booking-rooms/${bookingRoomId}/check-in-out`, {
    action,
  })
}
