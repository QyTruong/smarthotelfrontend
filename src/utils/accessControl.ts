import type { UserRole } from '../types/auth'

export interface NavigationItem {
  label: string
  path: string
  roles: readonly UserRole[]
}

export const navigationItems: readonly NavigationItem[] = [
  { label: 'Đặt phòng', path: '/bookings/new', roles: ['CUSTOMER'] },
  { label: 'Booking của tôi', path: '/bookings', roles: ['CUSTOMER'] },
  {
    label: 'Quản lý booking',
    path: '/reception/bookings',
    roles: ['RECEPTIONIST', 'MANAGER'],
  },
  {
    label: 'Trạng thái phòng',
    path: '/housekeeping/rooms',
    roles: ['HOUSEKEEPER', 'MANAGER'],
  },
  {
    label: 'Báo cáo doanh thu',
    path: '/accounting/reports',
    roles: ['ACCOUNTANT', 'MANAGER'],
  },
]

export const roleLabels: Record<UserRole, string> = {
  CUSTOMER: 'Khách hàng',
  RECEPTIONIST: 'Lễ tân',
  HOUSEKEEPER: 'Buồng phòng',
  ACCOUNTANT: 'Kế toán',
  MANAGER: 'Quản lý',
}

export const roleHomePaths: Record<UserRole, string> = {
  CUSTOMER: '/bookings',
  RECEPTIONIST: '/reception/bookings',
  HOUSEKEEPER: '/housekeeping/rooms',
  ACCOUNTANT: '/accounting/reports',
  MANAGER: '/reception/bookings',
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
    value.startsWith('/register')
  ) {
    return null
  }

  return value
}
