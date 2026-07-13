import type { AuditLog, Notification } from './types'

export const auditLogs: AuditLog[] = [
  { id: 1, userId: 1, action: 'LOGIN', module: 'Authentication', details: 'Admin user logged in', ipAddress: '192.168.1.100', timestamp: '2026-07-08T08:30:00Z' },
  { id: 2, userId: 7, action: 'UPDATE', module: 'Employee', details: 'Updated salary for EMP-0003 (John Doe)', ipAddress: '192.168.1.101', timestamp: '2026-07-08T09:15:00Z' },
  { id: 3, userId: 7, action: 'APPROVE', module: 'Leave', details: 'Approved leave request #1 for EMP-0003', ipAddress: '192.168.1.101', timestamp: '2026-07-08T09:20:00Z' },
  { id: 4, userId: 1, action: 'CREATE', module: 'User', details: 'Created user account for new employee EMP-0050', ipAddress: '192.168.1.100', timestamp: '2026-07-08T10:00:00Z' },
  { id: 5, userId: 3, action: 'UPDATE', module: 'Employee', details: 'Updated department assignment for EMP-0012', ipAddress: '192.168.1.105', timestamp: '2026-07-07T14:30:00Z' },
  { id: 6, userId: 7, action: 'DELETE', module: 'Document', details: 'Archived expired document #14 for EMP-0010', ipAddress: '192.168.1.101', timestamp: '2026-07-07T16:00:00Z' },
  { id: 7, userId: 5, action: 'UPDATE', module: 'Employee', details: 'Updated personal information for EMP-0005', ipAddress: '192.168.1.102', timestamp: '2026-07-07T11:45:00Z' },
  { id: 8, userId: 1, action: 'CONFIG', module: 'System', details: 'Changed system setting: password_expiry_days = 90', ipAddress: '192.168.1.100', timestamp: '2026-07-06T09:00:00Z' },
  { id: 9, userId: 7, action: 'CREATE', module: 'Employee', details: 'Created new employee record EMP-0049', ipAddress: '192.168.1.101', timestamp: '2026-07-06T13:20:00Z' },
  { id: 10, userId: 3, action: 'REJECT', module: 'Leave', details: 'Rejected leave request #10 for EMP-0035', ipAddress: '192.168.1.105', timestamp: '2026-07-06T10:15:00Z' },
  { id: 11, userId: 1, action: 'BACKUP', module: 'System', details: 'Manual database backup triggered', ipAddress: '192.168.1.100', timestamp: '2026-07-05T23:00:00Z' },
  { id: 12, userId: 7, action: 'EXPORT', module: 'Reports', details: 'Exported employee headcount report', ipAddress: '192.168.1.101', timestamp: '2026-07-05T15:30:00Z' },
  { id: 13, userId: 9, action: 'LOGIN_FAILED', module: 'Authentication', details: 'Failed login attempt for user sarah.davis', ipAddress: '192.168.1.200', timestamp: '2026-07-05T08:45:00Z' },
  { id: 14, userId: 1, action: 'UNLOCK', module: 'User', details: 'Unlocked account for user sarah.davis', ipAddress: '192.168.1.100', timestamp: '2026-07-05T09:00:00Z' },
  { id: 15, userId: 7, action: 'UPDATE', module: 'Department', details: 'Updated Engineering department budget to $15,000,000', ipAddress: '192.168.1.101', timestamp: '2026-07-04T11:00:00Z' },
]

export const notifications: Notification[] = [
  { id: 1, userId: 1, title: 'New Leave Request', message: 'EMP-0022 (Alice Chen) submitted a leave request for Sep 1-15', type: 'info', read: false, timestamp: '2026-07-08T09:00:00Z', link: '/leave' },
  { id: 2, userId: 7, title: 'Leave Request Pending', message: '3 leave requests pending your approval', type: 'warning', read: false, timestamp: '2026-07-08T08:00:00Z', link: '/leave' },
  { id: 3, userId: 1, title: 'System Backup Complete', message: 'Automated backup completed successfully at 02:00 AM', type: 'success', read: true, timestamp: '2026-07-08T02:00:00Z', link: null },
  { id: 4, userId: 3, title: 'Leave Approved', message: 'Your leave request (Jul 20-24) has been approved', type: 'success', read: false, timestamp: '2026-07-08T09:20:00Z', link: '/leave' },
  { id: 5, userId: 5, title: 'Leave Request Status', message: 'Your sick leave request (Jul 10-12) has been approved', type: 'success', read: true, timestamp: '2026-07-06T10:00:00Z', link: '/leave' },
  { id: 6, userId: 1, title: 'Security Alert', message: 'Failed login attempt detected for user sarah.davis', type: 'error', read: true, timestamp: '2026-07-05T08:45:00Z', link: '/audit' },
  { id: 7, userId: 7, title: 'Document Expiring', message: 'Passport copy for EMP-0001 expires on 2028-06-15', type: 'warning', read: false, timestamp: '2026-07-04T10:00:00Z', link: '/documents' },
  { id: 8, userId: 1, title: 'Payroll Ready', message: 'July payroll draft is ready for review', type: 'info', read: false, timestamp: '2026-07-01T14:00:00Z', link: '/payroll' },
  { id: 9, userId: 35, title: 'Leave Rejected', message: 'Your sick leave request (Jul 14) was rejected', type: 'error', read: false, timestamp: '2026-07-06T10:15:00Z', link: '/leave' },
  { id: 10, userId: 1, title: 'New Employee Onboarded', message: 'EMP-0050 has been successfully onboarded', type: 'info', read: true, timestamp: '2026-07-08T10:00:00Z', link: '/employees' },
]

export function getNotificationsForUser(userId: number): Notification[] {
  return notifications.filter((n) => n.userId === userId)
}

export function getUnreadNotificationsForUser(userId: number): Notification[] {
  return notifications.filter((n) => n.userId === userId && !n.read)
}
