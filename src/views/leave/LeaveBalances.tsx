import { useMemo } from 'react'
import Card from '../../components/Card'
import { leaveTypes as mockLeaveTypes, leaveBalances as mockBalances, getLeaveBalanceForEmployee } from '../../data/leaves'
import { employees as mockEmployees } from '../../data/employees'
import { filterByScope, getCurrentEmployeeId } from '../../data/dataScope'
import { getCurrentUser } from '../../data/auth'
import type { LeaveType, LeaveBalance as ApiLeaveBalance } from '../../api/leaves'

interface LeaveBalancesProps {
  selectedEmployeeId?: string | null
  balances?: ApiLeaveBalance[]
  leaveTypes?: LeaveType[]
}

export default function LeaveBalances({ selectedEmployeeId, balances: apiBalances, leaveTypes: apiLeaveTypes }: LeaveBalancesProps) {
  const user = getCurrentUser()
  const currentEmpId = getCurrentEmployeeId()

  const allLeaveTypes = apiLeaveTypes && apiLeaveTypes.length > 0
    ? apiLeaveTypes
    : mockLeaveTypes.map((lt) => ({ id: String(lt.id), name: lt.name, code: lt.code, isPaid: lt.paid } as LeaveType))

  // Use API balances when available
  const targetBalances: ApiLeaveBalance[] = useMemo(() => {
    if (apiBalances && apiBalances.length > 0) return apiBalances
    // Fallback to mock
    const mockEmpId = selectedEmployeeId ? Number(selectedEmployeeId) : currentEmpId ?? undefined
    if (!mockEmpId) return []
    return getLeaveBalanceForEmployee(mockEmpId).map((b) => ({
      id: `mock-${b.employeeId}-${b.leaveTypeId}`,
      employeeId: String(b.employeeId),
      leaveTypeId: String(b.leaveTypeId),
      year: 2026,
      initialBalance: b.total,
      earned: 0,
      used: b.used,
      expired: 0,
      adjusted: 0,
      carriedOver: 0,
      currentBalance: b.remaining,
      leaveType: mockLeaveTypes.find((t) => t.id === b.leaveTypeId) as any,
    }))
  }, [apiBalances, selectedEmployeeId, currentEmpId])

  // Show all employees for HR/Admin, self + team for manager, self for employee
  const visibleEmployees = useMemo(() => {
    if (user?.role === 'admin' || user?.role === 'hr') {
      return selectedEmployeeId
        ? mockEmployees.filter((e) => String(e.id) === selectedEmployeeId)
        : mockEmployees.filter((e) => filterByScope([e], (x) => x.id).length > 0).slice(0, 12)
    }
    return mockEmployees.filter((e) => filterByScope([e], (x) => x.id).length > 0).slice(0, 12)
  }, [user, selectedEmployeeId])

  if (selectedEmployeeId && targetBalances.length > 0) {
    const emp = mockEmployees.find((e) => String(e.id) === selectedEmployeeId)
    return (
      <div className="space-y-4">
        {emp && (
          <h3 className="text-sm font-semibold text-gray-700">
            {emp.firstName} {emp.lastName} — Leave Balances
          </h3>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {targetBalances.map((bal) => {
            const lt = allLeaveTypes.find((t) => String(t.id) === String(bal.leaveTypeId))
            const pct = bal.initialBalance > 0 ? (bal.currentBalance / bal.initialBalance) * 100 : 0
            return <BalanceCard key={bal.leaveTypeId} currentBalance={bal.currentBalance} initialBalance={bal.initialBalance} used={bal.used} leaveType={lt} pct={pct} />
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleEmployees.map((emp) => {
          // Use API balances if they match this employee
          const empApiBalances = apiBalances?.filter((b) => b.employeeId === String(emp.id)) ?? []
          const empBalances = empApiBalances.length > 0
            ? empApiBalances
            : getLeaveBalanceForEmployee(emp.id).map((b) => ({
                id: `mock-${b.employeeId}-${b.leaveTypeId}`,
                employeeId: String(b.employeeId),
                leaveTypeId: String(b.leaveTypeId),
                year: 2026,
                initialBalance: b.total,
                earned: 0,
                used: b.used,
                expired: 0,
                adjusted: 0,
                carriedOver: 0,
                currentBalance: b.remaining,
                leaveType: mockLeaveTypes.find((t) => t.id === b.leaveTypeId) as any,
              }))
          if (empBalances.length === 0) return null
          return (
            <Card key={emp.id} padding="sm">
              <p className="font-medium text-gray-800 mb-3 text-sm">
                {emp.firstName} {emp.lastName}
                {emp.managerId === currentEmpId && (
                  <span className="text-xs text-blue-500 ml-1">(report)</span>
                )}
              </p>
              <div className="space-y-2">
                {empBalances.slice(0, 5).map((bal) => {
                  const lt = allLeaveTypes.find((t) => String(t.id) === String(bal.leaveTypeId))
                  const pct = bal.initialBalance > 0 ? (bal.currentBalance / bal.initialBalance) * 100 : 0
                  return (
                    <div key={bal.leaveTypeId} className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 w-16 truncate">
                        {lt?.code ?? 'N/A'}
                      </span>
                      <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-all ${
                            pct > 30 ? 'bg-green-500' : pct > 10 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.max(pct, 2)}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-600 w-12 text-right">
                        {bal.currentBalance}/{bal.initialBalance}
                      </span>
                    </div>
                  )
                })}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function BalanceCard({ currentBalance, initialBalance, used, leaveType, pct }: { currentBalance: number; initialBalance: number; used: number; leaveType?: Pick<LeaveType, 'id' | 'name' | 'code' | 'isPaid'> | { id: number; name: string; code: string; paid: boolean }; pct: number }) {
  const isPaid = 'paid' in (leaveType ?? {}) ? (leaveType as any).paid : (leaveType as LeaveType)?.isPaid
  return (
    <Card padding="sm">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="font-medium text-sm text-gray-800">{leaveType?.name ?? 'Unknown'}</p>
          <p className="text-xs text-gray-400">{leaveType?.code}</p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
          isPaid ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'
        }`}>
          {isPaid ? 'Paid' : 'Unpaid'}
        </span>
      </div>

      <div className="flex items-baseline gap-1 mb-3">
        <span className={`text-2xl font-bold ${pct > 20 ? 'text-gray-800' : 'text-red-600'}`}>
          {currentBalance}
        </span>
        <span className="text-sm text-gray-400">/ {initialBalance} days</span>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-500">
          <span>Used: {used}</span>
          <span>Remaining: {currentBalance}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              pct > 30 ? 'bg-green-500' : pct > 10 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${Math.max(pct, 3)}%` }}
          />
        </div>
      </div>
    </Card>
  )
}
