import type { ReactNode } from 'react'
import { hasRole } from '../../data/permissions'
import type { User } from '../../data/types'

interface RequireRoleProps {
  /** Roles that can see this content */
  roles: User['role'][]
  /** Content to show if user has the required role */
  children: ReactNode
  /** Optional fallback content */
  fallback?: ReactNode
}

/** Declarative role gate — only renders children if user has one of the allowed roles */
export default function RequireRole({ roles, children, fallback = null }: RequireRoleProps) {
  if (hasRole(...roles)) return <>{children}</>
  return <>{fallback}</>
}
