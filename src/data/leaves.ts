import type { LeaveType, LeaveBalance, LeaveRequest } from './types'

export const leaveTypes: LeaveType[] = [
  { id: 1, name: 'Annual Leave', code: 'AL', daysPerYear: 20, paid: true, description: 'Paid time off for vacation or personal reasons' },
  { id: 2, name: 'Sick Leave', code: 'SL', daysPerYear: 12, paid: true, description: 'Medical leave for illness or injury' },
  { id: 3, name: 'Personal Leave', code: 'PL', daysPerYear: 5, paid: false, description: 'Unpaid leave for personal matters' },
  { id: 4, name: 'Maternity Leave', code: 'ML', daysPerYear: 90, paid: true, description: 'Maternity leave for expecting mothers' },
  { id: 5, name: 'Paternity Leave', code: 'PTL', daysPerYear: 14, paid: true, description: 'Paternity leave for new fathers' },
  { id: 6, name: 'Bereavement Leave', code: 'BL', daysPerYear: 5, paid: true, description: 'Leave for family bereavement' },
]

export const leaveBalances: LeaveBalance[] = [
  // eng.manager (emp 15)
  { employeeId: 15, leaveTypeId: 1, total: 20, used: 5, remaining: 15 },
  { employeeId: 15, leaveTypeId: 2, total: 12, used: 1, remaining: 11 },
  { employeeId: 15, leaveTypeId: 3, total: 5, used: 0, remaining: 5 },
  // john.doe (emp 3)
  { employeeId: 3, leaveTypeId: 1, total: 20, used: 12, remaining: 8 },
  { employeeId: 3, leaveTypeId: 2, total: 12, used: 3, remaining: 9 },
  { employeeId: 3, leaveTypeId: 3, total: 5, used: 0, remaining: 5 },
  // jane.smith (emp 5)
  { employeeId: 5, leaveTypeId: 1, total: 20, used: 15, remaining: 5 },
  { employeeId: 5, leaveTypeId: 2, total: 12, used: 4, remaining: 8 },
  { employeeId: 5, leaveTypeId: 5, total: 14, used: 14, remaining: 0 },
  // team member (emp 16)
  { employeeId: 16, leaveTypeId: 1, total: 20, used: 3, remaining: 17 },
  { employeeId: 16, leaveTypeId: 2, total: 12, used: 0, remaining: 12 },
  // team member (emp 18)
  { employeeId: 18, leaveTypeId: 1, total: 20, used: 7, remaining: 13 },
  { employeeId: 18, leaveTypeId: 2, total: 12, used: 2, remaining: 10 },
  // hr.director (emp 7) — for admin/hr view
  { employeeId: 7, leaveTypeId: 1, total: 20, used: 4, remaining: 16 },
  { employeeId: 7, leaveTypeId: 2, total: 12, used: 1, remaining: 11 },
]

export const leaveRequests: LeaveRequest[] = [
  // ── john.doe (emp 3) — Employee ──
  { id: 1, employeeId: 3, leaveTypeId: 1, startDate: '2026-07-20', endDate: '2026-07-24', totalDays: 5, reason: 'Family vacation to Baguio', status: 'Approved', approvedBy: 15, appliedDate: '2026-07-01', comments: 'Approved. Enjoy your trip!' },
  { id: 2, employeeId: 3, leaveTypeId: 2, startDate: '2026-07-10', endDate: '2026-07-10', totalDays: 1, reason: 'Dental appointment', status: 'Approved', approvedBy: 15, appliedDate: '2026-07-08', comments: '' },
  { id: 3, employeeId: 3, leaveTypeId: 1, startDate: '2026-08-05', endDate: '2026-08-06', totalDays: 2, reason: 'Attending a wedding', status: 'Pending', approvedBy: null, appliedDate: '2026-07-06', comments: '' },
  { id: 4, employeeId: 3, leaveTypeId: 3, startDate: '2026-06-15', endDate: '2026-06-15', totalDays: 1, reason: 'Personal errand', status: 'Rejected', approvedBy: 15, appliedDate: '2026-06-14', comments: 'Team deadline — please reschedule to next week' },

  // ── jane.smith (emp 5) — Employee ──
  { id: 5, employeeId: 5, leaveTypeId: 2, startDate: '2026-07-12', endDate: '2026-07-13', totalDays: 2, reason: 'Flu — doctor advised rest', status: 'Approved', approvedBy: 15, appliedDate: '2026-07-11', comments: 'Get well soon!' },
  { id: 6, employeeId: 5, leaveTypeId: 1, startDate: '2026-07-28', endDate: '2026-07-29', totalDays: 2, reason: 'Anniversary celebration', status: 'Pending', approvedBy: null, appliedDate: '2026-07-07', comments: '' },

  // ── eng.manager (emp 15) — Manager ──
  { id: 7, employeeId: 15, leaveTypeId: 1, startDate: '2026-07-25', endDate: '2026-07-29', totalDays: 5, reason: 'Annual family leave', status: 'Approved', approvedBy: 1, appliedDate: '2026-06-28', comments: '' },
  { id: 8, employeeId: 15, leaveTypeId: 6, startDate: '2026-07-16', endDate: '2026-07-16', totalDays: 1, reason: 'Attend funeral of a relative', status: 'Approved', approvedBy: 1, appliedDate: '2026-07-15', comments: 'Our condolences' },

  // ── Team members reporting to eng.manager (emp 15) ──
  { id: 9, employeeId: 16, leaveTypeId: 1, startDate: '2026-07-22', endDate: '2026-07-24', totalDays: 3, reason: 'Beach trip with family', status: 'Approved', approvedBy: 15, appliedDate: '2026-07-10', comments: 'Have fun!' },
  { id: 10, employeeId: 16, leaveTypeId: 2, startDate: '2026-07-08', endDate: '2026-07-08', totalDays: 1, reason: 'Medical checkup', status: 'Approved', approvedBy: 15, appliedDate: '2026-07-07', comments: '' },
  { id: 11, employeeId: 17, leaveTypeId: 1, startDate: '2026-08-01', endDate: '2026-08-05', totalDays: 5, reason: 'Province vacation', status: 'Pending', approvedBy: null, appliedDate: '2026-07-05', comments: '' },
  { id: 12, employeeId: 17, leaveTypeId: 3, startDate: '2026-07-15', endDate: '2026-07-15', totalDays: 1, reason: 'Bank errand', status: 'Rejected', approvedBy: 15, appliedDate: '2026-07-14', comments: 'Sprint review that day — please move to weekend' },
  { id: 13, employeeId: 18, leaveTypeId: 2, startDate: '2026-07-08', endDate: '2026-07-09', totalDays: 2, reason: 'Migraine — cannot work', status: 'Approved', approvedBy: 15, appliedDate: '2026-07-07', comments: 'Take rest' },
  { id: 14, employeeId: 18, leaveTypeId: 1, startDate: '2026-07-18', endDate: '2026-07-18', totalDays: 1, reason: 'Son\'s graduation', status: 'Pending', approvedBy: null, appliedDate: '2026-07-08', comments: '' },
  { id: 15, employeeId: 19, leaveTypeId: 5, startDate: '2026-08-20', endDate: '2026-09-03', totalDays: 14, reason: 'Paternity leave — newborn baby', status: 'Pending', approvedBy: null, appliedDate: '2026-07-01', comments: '' },
  { id: 16, employeeId: 20, leaveTypeId: 1, startDate: '2026-07-20', endDate: '2026-07-20', totalDays: 1, reason: 'Passport renewal', status: 'Pending', approvedBy: null, appliedDate: '2026-07-07', comments: '' },
  { id: 17, employeeId: 20, leaveTypeId: 2, startDate: '2026-07-14', endDate: '2026-07-14', totalDays: 1, reason: 'Doctor appointment', status: 'Rejected', approvedBy: 15, appliedDate: '2026-07-11', comments: 'Critical deployment — please reschedule' },

  // ── hr.director (emp 7) — For admin/hr view ──
  { id: 18, employeeId: 7, leaveTypeId: 1, startDate: '2026-08-15', endDate: '2026-08-19', totalDays: 5, reason: 'Family event in Cebu', status: 'Approved', approvedBy: 1, appliedDate: '2026-07-02', comments: '' },

  // ── Other employees for admin/hr full view ──
  { id: 19, employeeId: 8, leaveTypeId: 1, startDate: '2026-08-01', endDate: '2026-08-10', totalDays: 8, reason: 'International trip', status: 'Pending', approvedBy: null, appliedDate: '2026-07-06', comments: '' },
  { id: 20, employeeId: 12, leaveTypeId: 3, startDate: '2026-07-15', endDate: '2026-07-16', totalDays: 2, reason: 'Personal matters', status: 'Approved', approvedBy: 7, appliedDate: '2026-07-07', comments: '' },
]

export function getLeaveBalanceForEmployee(employeeId: number): LeaveBalance[] {
  return leaveBalances.filter((lb) => lb.employeeId === employeeId)
}

export function getLeaveRequestsForEmployee(employeeId: number): LeaveRequest[] {
  return leaveRequests.filter((lr) => lr.employeeId === employeeId)
}

export function getPendingLeaveRequests(): LeaveRequest[] {
  return leaveRequests.filter((lr) => lr.status === 'Pending')
}
