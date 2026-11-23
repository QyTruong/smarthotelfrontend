export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'light'
  | 'dark'

export interface RoomCategory {
  id: number
  name: string
  active: boolean
}

export type RoomStatus =
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'CLEANING'
  | 'MAINTENANCE'

export const ROOM_STATUSES: readonly RoomStatus[] = [
  'AVAILABLE',
  'OCCUPIED',
  'CLEANING',
  'MAINTENANCE',
]

export interface Room {
  id: number
  name: string
  capacity: number
  description: string | null
  price: string
  image: string | null
  room_category: RoomCategory
  status: RoomStatus
  active: boolean
}

export interface ServiceCategory {
  id: number
  name: string
  active: boolean
}

export interface Service {
  id: number
  name: string
  description: string | null
  price: string
  image: string | null
  service_category: ServiceCategory
}

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'CANCELED'

export const BOOKING_STATUSES: readonly BookingStatus[] = [
  'PENDING',
  'CONFIRMED',
  'CHECKED_IN',
  'CHECKED_OUT',
  'CANCELED',
]

export interface BookingRoom {
  id: number
  room: number
  room_name: string
  price_per_night: string
  start_date: string
  end_date: string
  check_in: string | null
  check_out: string | null
}

export interface BookingService {
  id: number
  service: number
  service_name: string
  unit_price: string
  quantity: number
  use_time: string | null
}

export interface Booking {
  id: number
  user: number
  status: BookingStatus
  special_requests: string | null
  total_amount: string
  booking_rooms: BookingRoom[]
  booking_services: BookingService[]
  created_at: string
}

export interface RoomSearchParams {
  start_date?: string
  end_date?: string
  capacity?: number
  category_id?: number
  min_price?: number
  max_price?: number
  page?: number
}

export interface CreateBookingPayload {
  room_ids: number[]
  start_date: string
  end_date: string
  special_requests?: string
}

export interface AddBookingServicePayload {
  service_id: number
  quantity: number
  use_time?: string
}

export type CheckInOutAction = 'check_in' | 'check_out'
