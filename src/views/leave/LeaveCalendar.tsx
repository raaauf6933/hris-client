import { useMemo, useState } from 'react'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import { leaveRequests as mockLeaveRequests, leaveTypes as mockLeaveTypes } from '../../data/leaves'
import { employees as mockEmployees } from '../../data/employees'
import { filterByScope, getCurrentEmployeeId } from '../../data/dataScope'
import { getCurrentUser } from '../../data/auth'
import type { LeaveRequest, LeaveType } from '../../api/leaves'

interface LeaveCalendarProps {
  requests?: LeaveRequest[]
  leaveTypes?: LeaveType[]
}

function getWeekDates(year: number, month: number): Date[][] {
  const weeks: Date[][] = []
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  // Start from Sunday of the first week
  const start = new Date(firstDay)
  start.setDate(start.getDate() - start.getDay())

  const cur = new Date(start)
  while (cur <= lastDay || cur.getDay() !== 0 || weeks.length < 6) {
    const week: Date[] = []
    for (let i = 0; i < 7; i++) {
      week.push(new Date(cur))
      cur.setDate(cur.getDate() + 1)
    }
    weeks.push(week)
    if (cur > lastDay && cur.getDay() === 0 && weeks.length >= 4) break
  }
  return weeks
}

function sameDay(d1: Date, d2: Date): boolean {
  return d1.getFullYear() === d2.getFullYear()
    && d1.getMonth() === d2.getMonth()
    && d1.getDate() === d2.getDate()
}

function formatDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface LeaveCalendarProps {}

export default function LeaveCalendar({ requests: apiRequests, leaveTypes: apiLeaveTypes }: LeaveCalendarProps) {
  const user = getCurrentUser()
  const currentEmpId = getCurrentEmployeeId()
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())

  const allLeaveTypes = apiLeaveTypes && apiLeaveTypes.length > 0
    ? apiLeaveTypes
    : mockLeaveTypes.map((lt) => ({ id: String(lt.id), name: lt.name, code: lt.code } as LeaveType))

  // Get scoped employees
  const scopedEmpIds = useMemo(() => {
    return mockEmployees
      .filter((e) => filterByScope([e], (x) => x.id).length > 0)
      .map((e) => String(e.id))
  }, [])

  // Use API requests if provided, otherwise fall back to mock
  const monthLeaves: (LeaveRequest & { _startDateStr: string; _endDateStr: string })[] = useMemo(() => {
    const monthStart = new Date(viewYear, viewMonth, 1).toISOString().split('T')[0]
    const monthEnd = new Date(viewYear, viewMonth + 1, 0).toISOString().split('T')[0]

    const source = apiRequests && apiRequests.length > 0
      ? apiRequests
      : mockLeaveRequests.map((lr) => ({
          id: String(lr.id),
          employeeId: String(lr.employeeId),
          startDate: lr.startDate,
          endDate: lr.endDate,
          status: lr.status as any,
          leaveTypeId: String(lr.leaveTypeId),
          leaveType: mockLeaveTypes.find((t) => t.id === lr.leaveTypeId) as any,
          employee: (() => { const emp = mockEmployees.find((e) => e.id === lr.employeeId); return emp ? { id: String(emp.id), firstName: emp.firstName, lastName: emp.lastName } : undefined })(),
        } as LeaveRequest))

    return source
      .filter((lr) => {
        if (!scopedEmpIds.includes(String((lr as any).employeeId ?? lr.employeeId))) return false
        if (lr.status === 'Rejected' || lr.status === 'Cancelled') return false
        const s = (lr.startDate as string)?.split('T')[0] ?? lr.startDate
        const e = (lr.endDate as string)?.split('T')[0] ?? lr.endDate
        return s <= monthEnd && e >= monthStart
      })
      .map((lr) => ({
        ...lr,
        _startDateStr: (lr.startDate as string)?.split('T')[0] ?? lr.startDate,
        _endDateStr: (lr.endDate as string)?.split('T')[0] ?? lr.endDate,
      })) as any
  }, [apiRequests, scopedEmpIds, viewYear, viewMonth])

  const weeks = useMemo(() => getWeekDates(viewYear, viewMonth), [viewYear, viewMonth])

  const getLeavesForDate = (date: Date) =>
    monthLeaves.filter((lr) => lr._startDateStr <= formatDateStr(date) && lr._endDateStr >= formatDateStr(date))

  const getEmpName = (lr: LeaveRequest) => {
    const emp = lr.employee
    return emp ? `${emp.firstName} ${emp.lastName?.[0] ?? ''}.` : '?'
  }

  const getLeaveCode = (lr: LeaveRequest) => {
    if (lr.leaveType?.code) return lr.leaveType.code
    return allLeaveTypes.find((t) => String(t.id) === String(lr.leaveTypeId))?.code ?? '?'
  }

  const navigateMonth = (delta: number) => {
    const newMonth = viewMonth + delta
    if (newMonth < 0) {
      setViewMonth(11)
      setViewYear(viewYear - 1)
    } else if (newMonth > 11) {
      setViewMonth(0)
      setViewYear(viewYear + 1)
    } else {
      setViewMonth(newMonth)
    }
  }

  const isToday = (d: Date) => sameDay(d, now)
  const isCurrentMonth = (d: Date) => d.getMonth() === viewMonth
  const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6

  return (
    <div className="space-y-4">
      {/* Month Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => navigateMonth(-1)}>←</Button>
          <h3 className="text-lg font-semibold text-gray-800">
            {months[viewMonth]} {viewYear}
          </h3>
          <Button variant="secondary" size="sm" onClick={() => navigateMonth(1)}>→</Button>
        </div>
        <Button variant="secondary" size="sm" onClick={() => { setViewMonth(now.getMonth()); setViewYear(now.getFullYear()) }}>
          Today
        </Button>
      </div>

      {/* Calendar Grid */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {dayHeaders.map((d) => (
                  <th key={d} className="px-1 py-2 text-center text-xs font-medium text-gray-500 bg-gray-50 border-b">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, wi) => (
                <tr key={wi}>
                  {week.map((date, di) => {
                    const leaves = getLeavesForDate(date)
                    return (
                      <td
                        key={di}
                        className={`px-1 py-1 border border-gray-100 align-top h-20 w-[14.28%] ${
                          !isCurrentMonth(date) ? 'bg-gray-50/50' : ''
                        } ${isToday(date) ? 'bg-blue-50/50' : ''}`}
                      >
                        <div className={`text-xs mb-0.5 px-0.5 ${
                          isWeekend(date) ? 'text-gray-300' :
                          !isCurrentMonth(date) ? 'text-gray-300' :
                          isToday(date) ? 'text-blue-600 font-bold' : 'text-gray-600'
                        }`}>
                          {date.getDate()}
                        </div>
                        <div className="space-y-0.5">
                          {leaves.slice(0, 3).map((lr) => (
                            <div
                              key={lr.id}
                              className={`text-[10px] px-1 py-0.5 rounded truncate ${
                                lr.status === 'Approved'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}
                              title={`${getEmpName(lr)}: ${getLeaveCode(lr)} (${lr.status})`}
                            >
                              {getEmpName(lr)}
                            </div>
                          ))}
                          {leaves.length > 3 && (
                            <div className="text-[10px] text-gray-400 px-1">
                              +{leaves.length - 3} more
                            </div>
                          )}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-green-100 inline-block" /> Approved
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-yellow-100 inline-block" /> Pending
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-blue-50 border border-blue-100 inline-block" /> Today
        </span>
      </div>
    </div>
  )
}
