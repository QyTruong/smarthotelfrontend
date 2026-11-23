import type {
  BadgeVariant,
  BookingStatus,
  RoomStatus,
} from '../types/hotel'

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatCurrency(value: string | number | null): string {
  if (value === null) {
    return '—'
  }

  const amount = typeof value === 'string' ? Number(value) : value
  return Number.isNaN(amount) ? '—' : currencyFormatter.format(amount)
}

export function formatDate(value: string | null): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

export function formatDateTime(value: string | null): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date)
}

export function nightsBetween(startDate: string, endDate: string): number {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const diff = end.getTime() - start.getTime()
  return diff > 0 ? Math.round(diff / 86_400_000) : 0
}

export function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export const roomStatusLabels: Record<RoomStatus, string> = {
  AVAILABLE: 'Trống',
  OCCUPIED: 'Có khách',
  CLEANING: 'Đang dọn dẹp',
  MAINTENANCE: 'Bảo trì',
}

export const roomStatusVariant: Record<RoomStatus, BadgeVariant> = {
  AVAILABLE: 'success',
  OCCUPIED: 'primary',
  CLEANING: 'warning',
  MAINTENANCE: 'secondary',
}

export const bookingStatusLabels: Record<BookingStatus, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  CHECKED_IN: 'Đã nhận phòng',
  CHECKED_OUT: 'Đã trả phòng',
  CANCELED: 'Đã hủy',
}

export const bookingStatusVariant: Record<BookingStatus, BadgeVariant> = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  CHECKED_IN: 'primary',
  CHECKED_OUT: 'success',
  CANCELED: 'secondary',
}
