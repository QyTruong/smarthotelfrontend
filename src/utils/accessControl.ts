import type { UserRole } from '../types/auth'

export interface NavigationItem {
  label: string
  path: string
  roles: readonly UserRole[]
}

export const navigationItems: readonly NavigationItem[] = [
  { label: 'Đặt phòng', path: '/bookings/new', roles: ['GUEST'] },
  { label: 'Booking của tôi', path: '/bookings', roles: ['GUEST'] },
  {
    label: 'Quản lý booking',
    path: '/reception/bookings',
    roles: ['RECEPTIONIST'],
  },
  {
    label: 'Phòng cần dọn',
    path: '/housekeeping/rooms',
    roles: ['HOUSEKEEPING'],
  },
  {
    label: 'Báo cáo doanh thu',
    path: '/accounting/reports',
    roles: ['ACCOUNTING'],
  },
  {
    label: 'Hóa đơn',
    path: '/accounting/invoices',
    roles: ['ACCOUNTING'],
  },
]

export const roleLabels: Record<UserRole, string> = {
  GUEST: 'Khách hàng',
  RECEPTIONIST: 'Lễ tân',
  HOUSEKEEPING: 'Buồng phòng',
  ACCOUNTING: 'Kế toán',
}

export const roleHomePaths: Record<UserRole, string> = {
  GUEST: '/bookings',
  RECEPTIONIST: '/reception/bookings',
  HOUSEKEEPING: '/housekeeping/rooms',
  ACCOUNTING: '/accounting/reports',
}

export function isAllowedRole(
  userRole: UserRole | undefined,
  allowedRoles: readonly UserRole[],
): boolean {
  return Boolean(userRole && allowedRoles.includes(userRole))
}

export function getSafeReturnPath(value: unknown): string | null {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.startsWith('/login') ||
    value.startsWith('/auth/callback')
  ) {
    return null
  }

  return value
}
