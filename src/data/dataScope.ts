// ── Data-Level Access Control ──
// Filters data based on the current user's role and reporting hierarchy
import { getCurrentUser } from './auth'
import { employees } from './employees'

/** Get the employee record for the currently logged-in user */
export function getCurrentEmployeeId(): number | null {
  const user = getCurrentUser()
  if (!user || !user.employeeId) return null
  return user.employeeId
}

/** Get all employee IDs that a manager can see (self + direct reports) */
export function getManagerScope(): number[] {
  const user = getCurrentUser()
  if (!user) return []

  // HR and Admin see everything
  if (user.role === 'admin' || user.role === 'hr') return []

  const ownEmpId = user.employeeId
  if (!ownEmpId) return []

  if (user.role === 'manager') {
    // Self + direct reports
    const directReports = employees
      .filter((e) => e.managerId === ownEmpId)
      .map((e) => e.id)
    return [ownEmpId, ...directReports]
  }

  // Employee: self only
  return [ownEmpId]
}

/** Filter an array of items by their employeeId, respecting role scope */
export function filterByScope<T>(items: T[], getEmpId: (item: T) => number): T[] {
  const user = getCurrentUser()
  if (!user) return []

  // Admin and HR see everything
  if (user.role === 'admin' || user.role === 'hr') return items

  const scope = getManagerScope()
  return items.filter((item) => scope.includes(getEmpId(item)))
}

/** Check if current user can see this employee's data */
export function canViewEmployee(employeeId: number): boolean {
  const user = getCurrentUser()
  if (!user) return false
  if (user.role === 'admin' || user.role === 'hr') return true

  const scope = getManagerScope()
  return scope.includes(employeeId)
}

/** Get readable scope label */
export function getScopeLabel(): string {
  const user = getCurrentUser()
  if (!user) return ''
  if (user.role === 'admin') return 'All Employees'
  if (user.role === 'hr') return 'All Employees'
  if (user.role === 'manager') return 'My Team'
  return 'My Records'
}
