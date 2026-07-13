// ── Role-Based Access Control ──
import { getCurrentUser } from './auth'
import type { User } from './types'

/** What actions can be performed on a module */
export type Permission = 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'process' | 'export'

/** Module IDs matching nav item IDs */
export type ModuleId =
  | 'dashboard' | 'employee' | 'organization' | 'leave'
  | 'attendance' | 'documents' | 'payroll' | 'reports'
  | 'administration' | 'audit'

/** Permission matrix: which roles can do what on which module */
const permissions: Record<ModuleId, Record<Permission, User['role'][]>> = {
  dashboard: {
    view:    ['admin','hr','manager','employee'],
    create:  [], edit: [], delete: [], approve: [], process: [], export: [],
  },
  employee: {
    view:    ['admin','hr','manager'],
    create:  ['admin','hr'],
    edit:    ['admin','hr'],
    delete:  ['admin'],
    approve: [], process: [], export: ['admin','hr'],
  },
  organization: {
    view:    ['admin','hr','manager'],
    create:  ['admin'],
    edit:    ['admin','hr'],
    delete:  ['admin'],
    approve: [], process: [], export: [],
  },
  leave: {
    view:    ['admin','hr','manager','employee'],
    create:  ['admin','hr','manager','employee'],
    edit:    ['admin','hr'],
    delete:  ['admin','hr'],
    approve: ['admin','hr','manager'],
    process: [], export: ['admin','hr'],
  },
  attendance: {
    view:    ['admin','hr','manager','employee'],
    create:  ['admin','hr'],
    edit:    ['admin','hr'],
    delete:  ['admin'],
    approve: ['admin','hr','manager'],
    process: [], export: ['admin','hr'],
  },
  documents: {
    view:    ['admin','hr','manager','employee'],
    create:  ['admin','hr','employee'],
    edit:    ['admin','hr'],
    delete:  ['admin','hr'],
    approve: [], process: [], export: [],
  },
  payroll: {
    view:    ['admin','hr','employee'],
    create:  [],
    edit:    ['admin','hr'],
    delete:  ['admin'],
    approve: ['admin'],
    process: ['admin','hr'],
    export:  ['admin','hr'],
  },
  reports: {
    view:    ['admin','hr'],
    create:  [],
    edit:    [],
    delete:  [],
    approve: [],
    process: [],
    export:  ['admin','hr'],
  },
  administration: {
    view:    ['admin'],
    create:  ['admin'],
    edit:    ['admin'],
    delete:  ['admin'],
    approve: [],
    process: [],
    export:  [],
  },
  audit: {
    view:    ['admin','hr'],
    create:  [],
    edit:    [],
    delete:  [],
    approve: [],
    process: [],
    export:  ['admin','hr'],
  },
}

/** Check if the current user can perform an action on a module */
export function canAccess(moduleId: ModuleId, action: Permission = 'view'): boolean {
  const user = getCurrentUser()
  if (!user) return false
  const allowed = permissions[moduleId]?.[action] ?? []
  return allowed.includes(user.role)
}

/** Get all module IDs the user can view (for sidebar filtering) */
export function getAccessibleModules(): ModuleId[] {
  const user = getCurrentUser()
  if (!user) return []
  return (Object.keys(permissions) as ModuleId[]).filter((mod) => {
    const allowed = permissions[mod]?.view ?? []
    return allowed.includes(user.role)
  })
}

/** Permission descriptions for UI hints */
export const roleDescriptions: Record<User['role'], string> = {
  admin:    'Full system access — manage users, payroll, reports, and configuration',
  hr:       'HR operations — manage employees, leaves, attendance, documents, and payroll',
  manager:  'Team management — view team data, approve leaves and attendance',
  employee: 'Self-service — view own records, request leaves, view payslips',
}

/** Check if the current user has one of the allowed roles */
export function hasRole(...roles: User['role'][]): boolean {
  const user = getCurrentUser()
  if (!user) return false
  return roles.includes(user.role)
}
