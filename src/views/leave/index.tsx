import { useState, useMemo, useCallback, useEffect } from 'react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Modal from '../../components/Modal'
import Card from '../../components/Card'
import { leaveRequests as mockLeaveRequests } from '../../data/leaves'
import { filterByScope, getScopeLabel, getCurrentEmployeeId } from '../../data/dataScope'
import { getCurrentUser } from '../../data/auth'
import LeaveRequestForm from './LeaveRequestForm'
import MyRequests from './MyRequests'
import ApprovalQueue from './ApprovalQueue'
import LeaveBalances from './LeaveBalances'
import LeaveCalendar from './LeaveCalendar'
import AllRequests from './AllRequests'
import LeaveSettings from './LeaveSettings'
import {
  getMyRequests,
  getLeaveTypes,
  getMyBalances,
  getPendingApprovals,
  createLeaveRequest,
  approveRequest,
  rejectRequest,
  cancelLeaveRequest,
  type LeaveRequest,
  type LeaveType,
  type LeaveBalance,
  type CreateLeaveRequestDto,
} from '../../api/leaves'

// ── Types ──

interface Tab {
  id: string
  label: string
  badge?: number
  roles: string[]
}

// ── Request Detail Modal (works with API LeaveRequest) ──

function RequestDetailModal({
  request,
  onClose,
}: {
  request: LeaveRequest | null
  onClose: () => void
}) {
  if (!request) return null

  const emp = request.employee
  const empName = emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown'
  const lt = request.leaveType

  return (
    <Modal open={true} onClose={onClose} title="Leave Request Detail" size="lg">
      <div className="space-y-4">
        <div className={`p-3 rounded-lg text-sm font-medium ${
          request.status === 'Approved' ? 'bg-green-50 text-green-700' :
          request.status === 'Pending' ? 'bg-yellow-50 text-yellow-700' :
          request.status === 'Rejected' ? 'bg-red-50 text-red-700' :
          'bg-gray-50 text-gray-600'
        }`}>
          Status: {request.status}
          {request.isEmergency && ' · Emergency Leave'}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div><p className="text-xs text-gray-400 mb-0.5">Employee</p><p className="text-sm text-gray-800">{empName}</p></div>
          <div><p className="text-xs text-gray-400 mb-0.5">Leave Type</p><p className="text-sm text-gray-800">{lt?.name ?? 'Unknown'} ({lt?.code ?? '—'})</p></div>
          <div><p className="text-xs text-gray-400 mb-0.5">Start Date</p><p className="text-sm text-gray-800">{request.startDate?.split('T')[0] ?? request.startDate}</p></div>
          <div><p className="text-xs text-gray-400 mb-0.5">End Date</p><p className="text-sm text-gray-800">{request.endDate?.split('T')[0] ?? request.endDate}</p></div>
          <div><p className="text-xs text-gray-400 mb-0.5">Total Days</p><p className="text-sm text-gray-800">{request.totalDays}</p></div>
          <div><p className="text-xs text-gray-400 mb-0.5">Applied</p><p className="text-sm text-gray-800">{request.createdAt ? new Date(request.createdAt).toLocaleDateString() : '—'}</p></div>
          <div className="col-span-2"><p className="text-xs text-gray-400 mb-0.5">Reason</p><p className="text-sm text-gray-800">{request.reason}</p></div>
          {request.rejectionReason && (
            <div className="col-span-2"><p className="text-xs text-gray-400 mb-0.5">Rejection Reason</p><p className="text-sm text-red-600">{request.rejectionReason}</p></div>
          )}
        </div>

        <div className="flex justify-end pt-3 border-t border-gray-100">
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  )
}

// ── Main Leave View ──

export default function LeaveView() {
  const user = getCurrentUser()
  const role = user?.role ?? 'employee'
  const currentEmpId = getCurrentEmployeeId()

  // ── API State ──
  const [apiRequests, setApiRequests] = useState<LeaveRequest[]>([])
  const [apiLeaveTypes, setApiLeaveTypes] = useState<LeaveType[]>([])
  const [apiBalances, setApiBalances] = useState<LeaveBalance[]>([])
  const [apiPendingApprovals, setApiPendingApprovals] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null)
  const [myStatusFilter, setMyStatusFilter] = useState('')
  const [activeTab, setActiveTab] = useState('my-requests')

  // ── Fetch data from API ──
  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [types, reqs, pending] = await Promise.all([
        getLeaveTypes(),
        getMyRequests({ limit: 50 }),
        role === 'manager' || role === 'hr' || role === 'admin'
          ? getPendingApprovals()
          : Promise.resolve([]),
      ])
      setApiLeaveTypes(types)
      setApiRequests(reqs.data)
      setApiPendingApprovals(pending)

      // Also fetch balances
      try {
        const balances = await getMyBalances()
        setApiBalances(balances)
      } catch {
        // Balances may fail if no data yet — non-critical
      }
    } catch (err: any) {
      console.error('Failed to fetch leave data:', err)
      setError(err.message || 'Failed to load leave data')
    } finally {
      setLoading(false)
    }
  }, [role])

  useEffect(() => { fetchData() }, [fetchData])

  // ── Pending count for approval badge ──
  const pendingCount = useMemo(() => {
    if (apiPendingApprovals.length > 0) return apiPendingApprovals.length
    // Fallback to mock
    if (role === 'admin' || role === 'hr') {
      return mockLeaveRequests.filter((lr) => lr.status === 'Pending').length
    }
    if (role === 'manager') {
      const scope = filterByScope(mockLeaveRequests, (l) => l.employeeId)
        .filter((lr) => lr.status === 'Pending' && lr.employeeId !== currentEmpId)
      return scope.length
    }
    return 0
  }, [role, currentEmpId, apiPendingApprovals])

  // ── Build tabs based on role ──
  const tabs = useMemo<Tab[]>(() => {
    const all: Tab[] = [
      { id: 'my-requests', label: 'My Requests', roles: ['admin', 'hr', 'manager', 'employee'] },
    ]
    if (role === 'manager' || role === 'hr' || role === 'admin') {
      all.push({ id: 'approvals', label: 'Approvals', badge: pendingCount, roles: ['admin', 'hr', 'manager'] })
      all.push({ id: 'calendar', label: role === 'manager' ? 'Team Calendar' : 'Calendar', roles: ['admin', 'hr', 'manager'] })
    }
    all.push({ id: 'balances', label: 'Balances', roles: ['admin', 'hr', 'manager', 'employee'] })
    if (role === 'hr' || role === 'admin') {
      all.push({ id: 'all-requests', label: 'All Requests', roles: ['admin', 'hr'] })
      all.push({ id: 'settings', label: 'Settings', roles: ['admin', 'hr'] })
    }
    return all
  }, [role, pendingCount])

  const visibleTabs = useMemo(() => tabs.filter((t) => t.roles.includes(role)), [tabs, role])
  const effectiveTab = useMemo(
    () => (visibleTabs.find((t) => t.id === activeTab) ? activeTab : visibleTabs[0]?.id ?? 'my-requests'),
    [activeTab, visibleTabs],
  )

  // ── Handlers — call real API ──

  const handleFileLeave = useCallback(async (data: CreateLeaveRequestDto) => {
    setActionLoading(true)
    try {
      await createLeaveRequest(data)
      setIsFormOpen(false)
      await fetchData() // refresh
    } catch (err: any) {
      alert(err.message || 'Failed to submit leave request')
    } finally {
      setActionLoading(false)
    }
  }, [fetchData])

  const handleApprove = useCallback(async (id: string | number) => {
    setActionLoading(true)
    try {
      await approveRequest(String(id))
      await fetchData()
    } catch (err: any) {
      // Fallback to mock mutation
      const lr = mockLeaveRequests.find((r) => r.id === Number(id))
      if (lr) lr.status = 'Approved'
    } finally {
      setActionLoading(false)
    }
  }, [fetchData])

  const handleReject = useCallback(async (id: string | number) => {
    setActionLoading(true)
    try {
      await rejectRequest(String(id), { reason: 'Rejected by manager' })
      await fetchData()
    } catch (err: any) {
      const lr = mockLeaveRequests.find((r) => r.id === Number(id))
      if (lr) lr.status = 'Rejected'
    } finally {
      setActionLoading(false)
    }
  }, [fetchData])

  const handleCancel = useCallback(async (id: string | number) => {
    setActionLoading(true)
    try {
      await cancelLeaveRequest(String(id))
      await fetchData()
    } catch (err: any) {
      const lr = mockLeaveRequests.find((r) => r.id === Number(id))
      if (lr) lr.status = 'Cancelled'
    } finally {
      setActionLoading(false)
    }
  }, [fetchData])

  const scopedCount = useMemo(
    () => apiRequests.length || filterByScope(mockLeaveRequests, (l) => l.employeeId).length,
    [apiRequests],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Management"
        subtitle={`${scopedCount} requests · ${getScopeLabel()}${loading ? ' · Loading...' : ''}`}
        actions={
          <Button size="sm" onClick={() => setIsFormOpen(true)} disabled={actionLoading}>
            + New Request
          </Button>
        }
      />

      {/* Error banner */}
      {error && (
        <Card padding="sm">
          <div className="flex items-center gap-2 text-sm text-red-600">
            <span>⚠ {error}</span>
            <Button variant="secondary" size="sm" onClick={fetchData}>Retry</Button>
          </div>
        </Card>
      )}

      {/* Role-based Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit flex-wrap">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
              effectiveTab === tab.id
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
            {tab.badge !== undefined && tab.badge > 0 && (
              <Badge variant="warning" size="sm">{tab.badge}</Badge>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-75">
        {loading && apiRequests.length === 0 ? (
          <Card padding="md"><div className="text-center py-8 text-gray-400">Loading leave data...</div></Card>
        ) : (
          <>
            {effectiveTab === 'my-requests' && (
              <MyRequests
                statusFilter={myStatusFilter}
                onStatusFilterChange={setMyStatusFilter}
                onViewRequest={(id) => {
                  const found = apiRequests.find((r) => r.id === id)
                  setSelectedRequest(found ?? null)
                }}
                onCancelRequest={(id) => handleCancel(id)}
                requests={apiRequests}
                leaveTypes={apiLeaveTypes}
              />
            )}

            {effectiveTab === 'approvals' && (
              <ApprovalQueue
                onApprove={(id) => handleApprove(id)}
                onReject={(id) => handleReject(id)}
                onViewDetail={(id) => {
                  const found = apiPendingApprovals.find((r) => r.id === id)
                  setSelectedRequest(found ?? null)
                }}
                pendingRequests={apiPendingApprovals}
                leaveTypes={apiLeaveTypes}
              />
            )}

            {effectiveTab === 'calendar' && (
              <LeaveCalendar requests={apiRequests} leaveTypes={apiLeaveTypes} />
            )}

            {effectiveTab === 'balances' && (
              <LeaveBalances balances={apiBalances} leaveTypes={apiLeaveTypes} />
            )}

            {effectiveTab === 'all-requests' && (
              <AllRequests
                onViewRequest={(id) => {
                  const found = apiRequests.find((r) => r.id === id)
                  setSelectedRequest(found ?? null)
                }}
                onApprove={(id) => handleApprove(id)}
                onReject={(id) => handleReject(id)}
                requests={apiRequests}
                leaveTypes={apiLeaveTypes}
              />
            )}

            {effectiveTab === 'settings' && <LeaveSettings />}
          </>
        )}
      </div>

      {/* Modals */}
      <LeaveRequestForm
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFileLeave}
        leaveTypes={apiLeaveTypes}
        balances={apiBalances}
      />

      {selectedRequest !== null && (
        <RequestDetailModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
        />
      )}
    </div>
  )
}
