import { useState, useMemo } from 'react'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Select from '../../components/Select'
import { employees } from '../../data/employees'
import { departments } from '../../data/departments'
import { leaveRequests, leaveTypes } from '../../data/leaves'
import { attendanceRecords } from '../../data/attendance'

type ReportType = 'headcount' | 'leave' | 'attendance'

export default function ReportsView() {
  const [reportType, setReportType] = useState<ReportType>('headcount')
  const [deptFilter, setDeptFilter] = useState('')

  const filteredEmployees = useMemo(() => {
    return deptFilter
      ? employees.filter((e) => e.departmentId === Number(deptFilter))
      : employees
  }, [deptFilter])

  const headcountByDept = useMemo(() => {
    return departments.map((d) => ({
      ...d,
      count: employees.filter((e) => e.departmentId === d.id).length,
      active: employees.filter((e) => e.departmentId === d.id && e.employmentStatus === 'Active').length,
      avgSalary: (() => {
        const deptEmps = employees.filter((e) => e.departmentId === d.id)
        return deptEmps.length ? Math.round(deptEmps.reduce((a, e) => a + e.salary, 0) / deptEmps.length) : 0
      })(),
    })).sort((a, b) => b.count - a.count)
  }, [])

  const leaveReport = useMemo(() => {
    return leaveTypes.map((lt) => ({
      ...lt,
      total: leaveRequests.filter((lr) => lr.leaveTypeId === lt.id).length,
      approved: leaveRequests.filter((lr) => lr.leaveTypeId === lt.id && lr.status === 'Approved').length,
      pending: leaveRequests.filter((lr) => lr.leaveTypeId === lt.id && lr.status === 'Pending').length,
    }))
  }, [])

  const attendanceReport = useMemo(() => {
    const empSummary = new Map<number, { present: number; absent: number; late: number; halfDay: number }>()
    attendanceRecords.forEach((r) => {
      if (!empSummary.has(r.employeeId)) empSummary.set(r.employeeId, { present: 0, absent: 0, late: 0, halfDay: 0 })
      const s = empSummary.get(r.employeeId)!
      if (r.status === 'Present') s.present++
      else if (r.status === 'Absent') s.absent++
      else if (r.status === 'Late') s.late++
      else if (r.status === 'Half Day') s.halfDay++
    })
    return Array.from(empSummary.entries())
      .map(([empId, summary]) => {
        const emp = employees.find((e) => e.id === empId)
        const total = summary.present + summary.absent + summary.late + summary.halfDay
        const rate = total > 0 ? Math.round((summary.present / total) * 100) : 0
        return { employeeId: empId, name: emp ? `${emp.firstName} ${emp.lastName}` : 'N/A', ...summary, rate, total }
      })
      .sort((a, b) => a.rate - b.rate)
      .slice(0, 15)
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        actions={<Button variant="secondary" size="sm">Export PDF</Button>}
      />

      {/* Report Type Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {([
          { key: 'headcount' as ReportType, label: 'Headcount Report' },
          { key: 'leave' as ReportType, label: 'Leave Report' },
          { key: 'attendance' as ReportType, label: 'Attendance Report' },
        ]).map((t) => (
          <button
            key={t.key}
            onClick={() => setReportType(t.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              reportType === t.key ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {reportType === 'headcount' && (
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Headcount by Department</h2>
            <span className="text-sm text-gray-500 ml-auto">Total: {employees.length} employees</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Headcount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Active</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg Salary</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">% of Total</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {headcountByDept.map((d) => (
                  <tr key={d.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">{d.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{d.count}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{d.active}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">${d.avgSalary.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-100 rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(d.count / employees.length) * 100}%` }} />
                        </div>
                        {((d.count / employees.length) * 100).toFixed(1)}%
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {reportType === 'leave' && (
        <Card>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Leave Utilization</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Leave Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Requests</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Approved</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pending</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leaveReport.map((lr) => (
                  <tr key={lr.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">{lr.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{lr.total}</td>
                    <td className="px-6 py-4 text-sm"><Badge variant="success" size="sm">{lr.approved}</Badge></td>
                    <td className="px-6 py-4 text-sm"><Badge variant="warning" size="sm">{lr.pending}</Badge></td>
                    <td className="px-6 py-4 text-sm text-gray-600">{lr.paid ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {reportType === 'attendance' && (
        <Card>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Attendance Summary (Jul 1-8, 2026)</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Present</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Late</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Absent</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Half Day</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attendance Rate</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {attendanceReport.map((r) => (
                  <tr key={r.employeeId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">{r.name}</td>
                    <td className="px-6 py-4 text-sm text-green-600 font-medium">{r.present}</td>
                    <td className="px-6 py-4 text-sm text-yellow-600">{r.late}</td>
                    <td className="px-6 py-4 text-sm text-red-600">{r.absent}</td>
                    <td className="px-6 py-4 text-sm text-blue-600">{r.halfDay}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`font-semibold ${r.rate >= 90 ? 'text-green-600' : r.rate >= 75 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {r.rate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
