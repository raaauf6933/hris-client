import { useMemo } from 'react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Select from '../../components/Select'
import { leaveRequests as mockLeaveRequests, leaveTypes as mockLeaveTypes } from '../../data/leaves'
import { employees as mockEmployees } from '../../data/employees'
import { filterByScope } from '../../data/dataScope'
import type { LeaveRequest, LeaveType } from '../../api/leaves'

const statusVariant: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
  Approved: 'success',
  Pending: 'warning',
  Rejected: 'danger',
  Cancelled: 'default',
}

interface MyRequestsProps {
  statusFilter: string
  onStatusFilterChange: (val: string) => void
  onViewRequest: (id: string) => void
  onCancelRequest: (id: string) => void
  requests?: LeaveRequest[]
  leaveTypes?: LeaveType[]
}

export default function MyRequests({
  statusFilter,
  onStatusFilterChange,
  onViewRequest,
  onCancelRequest,
  requests: apiRequests,
  leaveTypes: apiLeaveTypes,
}: MyRequestsProps) {
  const allLeaveTypes = apiLeaveTypes && apiLeaveTypes.length > 0
    ? apiLeaveTypes
    : mockLeaveTypes.map((lt) => ({ id: String(lt.id), name: lt.name, code: lt.code } as LeaveType))

  // Use API data when available, fall back to mock (mapped to API shape)
  const scoped = useMemo(() => {
    if (apiRequests && apiRequests.length > 0) return apiRequests
    return filterByScope(mockLeaveRequests, (l) => l.employeeId).map((lr) => ({
      id: String(lr.id),
      employeeId: String(lr.employeeId),
      leaveTypeId: String(lr.leaveTypeId),
      startDate: lr.startDate,
      endDate: lr.endDate,
      totalDays: lr.totalDays,
      reason: lr.reason,
      status: lr.status,
      createdAt: lr.appliedDate,
      employee: (() => {
        const emp = mockEmployees.find((e) => e.id === lr.employeeId)
        return emp ? { id: String(emp.id), firstName: emp.firstName, lastName: emp.lastName, employeeCode: emp.employeeId } : undefined
      })(),
      leaveType: mockLeaveTypes.find((t) => t.id === lr.leaveTypeId) as any,
    } as LeaveRequest))
  }, [apiRequests])
  const filtered = useMemo(
    () => (statusFilter ? scoped.filter((l) => (l as any).status === statusFilter || l.status === statusFilter) : scoped),
    [scoped, statusFilter],
  )

  const getEmployeeName = (lr: LeaveRequest) => {
    const emp = lr.employee
    return emp ? `${emp.firstName} ${emp.lastName}` : (lr as any).employeeId ? `EMP-${(lr as any).employeeId}` : 'Unknown'
  }

  const getLeaveTypeName = (lr: LeaveRequest) => {
    if (lr.leaveType?.name) return lr.leaveType.name
    const lt = allLeaveTypes.find((t) => String(t.id) === String(lr.leaveTypeId))
    return lt?.name ?? 'Unknown'
  }

  const getLeaveTypeCode = (lr: LeaveRequest) => {
    if (lr.leaveType?.code) return lr.leaveType.code
    const lt = allLeaveTypes.find((t) => String(t.id) === String(lr.leaveTypeId))
    return lt?.code ?? '—'
  }

  const formatDate = (d: string) => d?.split('T')[0] ?? d

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-3 items-center">
        <Select
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'Pending', label: 'Pending' },
            { value: 'Approved', label: 'Approved' },
            { value: 'Rejected', label: 'Rejected' },
            { value: 'Cancelled', label: 'Cancelled' },
          ]}
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
        />
        <span className="text-sm text-gray-500">{filtered.length} request{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Request List */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Applied</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                  No leave requests found
                </td>
              </tr>
            ) : (
              filtered.map((lr) => (
                <tr key={lr.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-800">
                    {getEmployeeName(lr)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                    <span className="font-mono text-xs text-gray-400 mr-1">{getLeaveTypeCode(lr)}</span>
                    {getLeaveTypeName(lr)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                    {formatDate(lr.startDate)} → {formatDate(lr.endDate)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 text-center">
                    {lr.totalDays}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    {lr.createdAt ? new Date(lr.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Badge variant={statusVariant[lr.status] ?? 'default'} size="sm">
                      {lr.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm space-x-1">
                    {lr.status === 'Pending' || lr.status === 'Approved' ? (
                      <Button variant="danger" size="sm" onClick={() => onCancelRequest(lr.id)}>
                        Cancel
                      </Button>
                    ) : (
                      <Button variant="secondary" size="sm" onClick={() => onViewRequest(lr.id)}>
                        View
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
