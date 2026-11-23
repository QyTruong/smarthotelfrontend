import { Badge } from 'react-bootstrap'
import type { BadgeVariant } from '../types/hotel'

interface StatusBadgeProps {
  label: string
  variant: BadgeVariant
}

export function StatusBadge({ label, variant }: StatusBadgeProps) {
  return <Badge bg={variant}>{label}</Badge>
}
