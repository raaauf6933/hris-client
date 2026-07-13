import type { User } from './types'

export const users: User[] = [
  { id: 1, employeeId: 1, username: 'admin', email: 'admin@company.com', role: 'admin', status: 'Active', lastLogin: '2026-07-08T08:30:00Z', createdAt: '2020-01-15' },
  { id: 2, employeeId: 7, username: 'hr.director', email: 'hr.director@company.com', role: 'hr', status: 'Active', lastLogin: '2026-07-08T07:45:00Z', createdAt: '2020-02-01' },
  { id: 3, employeeId: 15, username: 'eng.manager', email: 'eng.manager@company.com', role: 'manager', status: 'Active', lastLogin: '2026-07-08T09:00:00Z', createdAt: '2020-03-10' },
  { id: 4, employeeId: 3, username: 'john.doe', email: 'john.doe@company.com', role: 'employee', status: 'Active', lastLogin: '2026-07-08T08:15:00Z', createdAt: '2021-06-01' },
  { id: 5, employeeId: 5, username: 'jane.smith', email: 'jane.smith@company.com', role: 'employee', status: 'Active', lastLogin: '2026-07-07T17:30:00Z', createdAt: '2021-07-15' },
  { id: 6, employeeId: 10, username: 'bob.wilson', email: 'bob.wilson@company.com', role: 'manager', status: 'Active', lastLogin: '2026-07-08T09:20:00Z', createdAt: '2021-02-20' },
  { id: 7, employeeId: 12, username: 'alice.chen', email: 'alice.chen@company.com', role: 'employee', status: 'Active', lastLogin: '2026-07-08T08:00:00Z', createdAt: '2022-01-10' },
  { id: 8, employeeId: 20, username: 'mike.brown', email: 'mike.brown@company.com', role: 'manager', status: 'Active', lastLogin: '2026-07-07T16:45:00Z', createdAt: '2021-09-01' },
  { id: 9, employeeId: 25, username: 'sarah.davis', email: 'sarah.davis@company.com', role: 'employee', status: 'Inactive', lastLogin: '2026-06-15T11:00:00Z', createdAt: '2022-03-15' },
  { id: 10, employeeId: 30, username: 'tom.lee', email: 'tom.lee@company.com', role: 'hr', status: 'Active', lastLogin: '2026-07-08T07:30:00Z', createdAt: '2020-11-01' },
]

export function getUserByRole(role: User['role']): User[] {
  return users.filter((u) => u.role === role)
}
