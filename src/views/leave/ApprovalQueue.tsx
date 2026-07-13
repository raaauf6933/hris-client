import { useMemo, useState } from 'react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import { leaveRequests as mockLeaveRequests, leaveTypes as mockLeaveTypes } from '../../data/leaves'
import { employees as mockEmployees } from '../../data/employees'
import { getCurrentEmployeeId, getManagerScope } from '../../data/dataScope'
import { getCurrentUser } from '../../data/auth'
import type { LeaveRequest, LeaveType } from '../../api/leaves'

interface ApprovalQueueProps {
  onApprove: (id: string) => void
  onReject: (id: string) => void
  onViewDetail: (id: string) => void
  pendingRequests?: LeaveRequest[]
  leaveTypes?: LeaveType[]
}

export default function ApprovalQueue({ onApprove, onReject, onViewDetail, pendingRequests: apiPending, leaveTypes: apiLeaveTypes }: ApprovalQueueProps) {
  const user = getCurrentUser()
  const currentEmpId = getCurrentEmployeeId()
  const [confirmReject, setConfirmReject] = useState<string | null>(null)

  const allLeaveTypes = apiLeaveTypes && apiLeaveTypes.length > 0
    ? apiLeaveTypes
    : mockLeaveTypes.map((lt) => ({ id: String(lt.id), name: lt.name, code: lt.code } as LeaveType))

  const pending: LeaveRequest[] = useMemo(() => {
    if (apiPending && apiPending.length > 0) return apiPending
    // Fallback to mock
    const filtered = user?.role === 'admin' || user?.role === 'hr'
      ? mockLeaveRequests.filter((lr) => lr.status === 'Pending')
      : (() => { const scope = getManagerScope().filter((id) => id !== currentEmpId); return mockLeaveRequests.filter((lr) => lr.status === 'Pending' && scope.includes(lr.employeeId)) })()
    return filtered.map((lr) => ({
      id: String(lr.id),
      employeeId: String(lr.employeeId),
      leaveTypeId: String(lr.leaveTypeId),
      startDate: lr.startDate,
      endDate: lr.endDate,
      totalDays: lr.totalDays,
      reason: lr.reason,
      status: lr.status as any,
      isEmergency: (lr as any).isEmergency ?? false,
      createdAt: lr.appliedDate,
      employee: (() => { const emp = mockEmployees.find((e) => e.id === lr.employeeId); return emp ? { id: String(emp.id), firstName: emp.firstName, lastName: emp.lastName, employeeCode: emp.employeeId } : undefined })(),
      leaveType: mockLeaveTypes.find((t) => t.id === lr.leaveTypeId) as any,
    } as LeaveRequest))
  }, [apiPending, user, currentEmpId])

  // Split into overdue (>72h) and new
  const now = new Date()
  const overdue = useMemo(
    () =>
      pending.filter((lr) => {
        const created = lr.createdAt ? new Date(lr.createdAt) : new Date()
        const hours = (now.getTime() - created.getTime()) / (1000 * 60 * 60)
        return hours > 72
      }),
    [pending, now],
  )
  const recent = useMemo(
    () => pending.filter((lr) => !overdue.includes(lr)),
    [pending, overdue],
  )

  const getEmployeeName = (lr: LeaveRequest) => {
    const emp = lr.employee
    return emp ? `${emp.firstName} ${emp.lastName}` : `EMP-${(lr as any).employeeId ?? '?'}`
  }

  const getLeaveTypeName = (lr: LeaveRequest) => {
    if (lr.leaveType?.name) return lr.leaveType.name
    return allLeaveTypes.find((t) => String(t.id) === String(lr.leaveTypeId))?.name ?? 'Unknown'
  }

  const getDaysSince = (lr: LeaveRequest) => {
    const created = lr.createdAt ? new Date(lr.createdAt) : new Date()
    const diff = now.getTime() - created.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    return `${days} days ago`
  }

  const formatDate = (d: string) => d?.split('T')[0] ?? d

  const renderRequestRow = (lr: LeaveRequest, isOverdue: boolean) => (
    <div
      key={lr.id}
      className={`p-4 rounded-lg border ${
        isOverdue ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-gray-800 text-sm">
              {getEmployeeName(lr)}
            </span>
            <Badge variant={isOverdue ? 'danger' : 'warning'} size="sm">
              {isOverdue ? 'Overdue' : 'Pending'}
            </Badge>
            {lr.isEmergency && (
              <Badge variant="danger" size="sm">Emergency</Badge>
            )}
          </div>
          <p className="text-sm text-gray-600">
            {getLeaveTypeName(lr)} · {formatDate(lr.startDate)} → {formatDate(lr.endDate)} ·{' '}
            {lr.totalDays} day{lr.totalDays !== 1 ? 's' : ''}
          </p>
          <p className="text-sm text-gray-500 mt-0.5">
            Filed {getDaysSince(lr)} · Reason: {lr.reason}
          </p>
          {lr.comments && (
            <p className="text-xs text-gray-400 mt-1 italic">"{lr.comments}"</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="primary" size="sm" onClick={() => onApprove(lr.id)}>
            Approve
          </Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmReject(lr.id)}>
            Reject
          </Button>
          <Button variant="secondary" size="sm" onClick={() => onViewDetail(lr.id)}>
            Detail
          </Button>
        </div>
      </div>

      {/* Inline Reject Confirmation */}
      {confirmReject === lr.id && (
        <div className="mt-3 p-3 bg-red-100 rounded-lg border border-red-200">
          <p className="text-sm text-red-700 mb-2">
            Reject {getEmployeeName(lr)}'s {getLeaveTypeName(lr)} request?
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                onReject(lr.id)
                setConfirmReject(null)
              }}
            >
              Confirm Reject
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setConfirmReject(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )

  if (pending.length === 0) {
    return (
      <Card padding="md">
        <div className="text-center py-8 text-gray-400">
          <p className="text-lg mb-1">✅ All caught up!</p>
          <p className="text-sm">No pending leave requests to review.</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="flex items-center gap-4 text-sm">
        <span className="font-medium text-gray-700">
          {pending.length} pending request{pending.length !== 1 ? 's' : ''}
        </span>
        {overdue.length > 0 && (
          <span className="text-red-600 font-medium">
            ⚠ {overdue.length} overdue
          </span>
        )}
      </div>

      {/* Overdue Section */}
      {overdue.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-red-700 flex items-center gap-2">
            <span>⚠ Overdue</span>
            <Badge variant="danger" size="sm">{overdue.length}</Badge>
          </h3>
          {overdue.map((lr) => renderRequestRow(lr, true))}
        </div>
      )}

      {/* Recent Section */}
      {recent.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">
            Recent ({recent.length})
          </h3>
          {recent.map((lr) => renderRequestRow(lr, false))}
        </div>
      )}
    </div>
  )
}
