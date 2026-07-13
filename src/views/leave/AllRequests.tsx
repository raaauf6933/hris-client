import { useMemo, useState } from 'react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Select from '../../components/Select'
import TextField from '../../components/TextField'
import { leaveRequests as mockLeaveRequests, leaveTypes as mockLeaveTypes } from '../../data/leaves'
import { employees as mockEmployees } from '../../data/employees'
import { departments as mockDepartments } from '../../data/departments'
import type { LeaveRequest, LeaveType } from '../../api/leaves'

const statusVariant: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
  Approved: 'success',
  Pending: 'warning',
  Rejected: 'danger',
  Cancelled: 'default',
}

interface AllRequestsProps {
  onViewRequest: (id: string) => void
  onApprove: (id: string) => void
  onReject: (id: string) => void
  requests?: LeaveRequest[]
  leaveTypes?: LeaveType[]
}

export default function AllRequests({ onViewRequest, onApprove, onReject, requests: apiRequests, leaveTypes: apiLeaveTypes }: AllRequestsProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const allLeaveTypes = apiLeaveTypes && apiLeaveTypes.length > 0
    ? apiLeaveTypes
    : mockLeaveTypes.map((lt) => ({ id: String(lt.id), name: lt.name, code: lt.code } as LeaveType))

  const allRequests: LeaveRequest[] = useMemo(() => {
    if (apiRequests && apiRequests.length > 0) return apiRequests
    return mockLeaveRequests.map((lr) => ({
      id: String(lr.id),
      employeeId: String(lr.employeeId),
      leaveTypeId: String(lr.leaveTypeId),
      startDate: lr.startDate,
      endDate: lr.endDate,
      totalDays: lr.totalDays,
      reason: lr.reason,
      status: lr.status as any,
      createdAt: lr.appliedDate,
      employee: (() => { const emp = mockEmployees.find((e) => e.id === lr.employeeId); return emp ? { id: String(emp.id), firstName: emp.firstName, lastName: emp.lastName, employeeCode: emp.employeeId, department: { id: String(emp.departmentId), name: mockDepartments.find(d => d.id === emp.departmentId)?.name ?? '—' } } : undefined })(),
      leaveType: mockLeaveTypes.find((t) => t.id === lr.leaveTypeId) as any,
    } as LeaveRequest))
  }, [apiRequests])

  const getEmployeeName = (lr: LeaveRequest) => {
    const emp = lr.employee
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown'
  }

  const getEmpDept = (lr: LeaveRequest) => lr.employee?.department?.name ?? '—'

  const getLeaveTypeName = (lr: LeaveRequest) => {
    if (lr.leaveType?.name) return lr.leaveType.name
    return allLeaveTypes.find((t) => String(t.id) === String(lr.leaveTypeId))?.name ?? 'Unknown'
  }

  const filtered = useMemo(() => {
    let result = [...allRequests]

    if (statusFilter) result = result.filter((lr) => lr.status === statusFilter)
    if (typeFilter) result = result.filter((lr) => String(lr.leaveTypeId) === typeFilter)
    if (deptFilter) {
      result = result.filter((lr) => String((lr.employee as any)?.departmentId ?? lr.employee?.department?.id) === deptFilter)
    }
    if (search) {
      const q = search.toLowerCase()
      result = result.filter((lr) => {
        const name = getEmployeeName(lr).toLowerCase()
        const type = getLeaveTypeName(lr).toLowerCase()
        return name.includes(q) || type.includes(q) || lr.reason.toLowerCase().includes(q)
      })
    }

    result.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
    return result
  }, [allRequests, search, statusFilter, deptFilter, typeFilter])

  const formatDate = (d: string) => d?.split('T')[0] ?? d

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-wrap gap-3 items-center">
          <TextField
            placeholder="Search employee, type, reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56"
          />
          <Select
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Approved', label: 'Approved' },
              { value: 'Rejected', label: 'Rejected' },
              { value: 'Cancelled', label: 'Cancelled' },
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />
          <Select
            placeholder="All Departments"
            options={mockDepartments.map((d) => ({ value: d.id, label: d.name }))}
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          />
          <Select
            placeholder="All Types"
            options={allLeaveTypes.map((lt) => ({ value: lt.id, label: lt.name }))}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          />
          <span className="text-sm text-gray-500 ml-auto">
            {filtered.length} request{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </Card>

      {/* Table */}
      <Card padding="none">
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Applied</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                    No leave requests match your filters
                  </td>
                </tr>
              ) : (
                filtered.map((lr) => (
                  <tr key={lr.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-800">
                      {getEmployeeName(lr)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {getEmpDept(lr)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                      {getLeaveTypeName(lr)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 font-mono">
                      {formatDate(lr.startDate)} → {formatDate(lr.endDate)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 text-center">
                      {lr.totalDays}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge variant={statusVariant[lr.status] ?? 'default'} size="sm">
                        {lr.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {lr.createdAt ? new Date(lr.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm space-x-1">
                      {lr.status === 'Pending' ? (
                        <>
                          <Button variant="primary" size="sm" onClick={() => onApprove(lr.id)}>Approve</Button>
                          <Button variant="danger" size="sm" onClick={() => onReject(lr.id)}>Reject</Button>
                        </>
                      ) : (
                        <Button variant="secondary" size="sm" onClick={() => onViewRequest(lr.id)}>View</Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
