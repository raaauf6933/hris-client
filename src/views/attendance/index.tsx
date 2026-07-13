import { useState, useMemo } from 'react'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Select from '../../components/Select'
import { getAttendanceByDate } from '../../data/attendance'
import { employees } from '../../data/employees'
import { filterByScope, getScopeLabel } from '../../data/dataScope'

const statusVariant: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
  'Present': 'success',
  'Late': 'warning',
  'Absent': 'danger',
  'Half Day': 'info',
  'Holiday': 'info',
  'Weekend': 'default',
}

export default function AttendanceView() {
  const [dateFilter, setDateFilter] = useState('2026-07-08')
  const [deptFilter, setDeptFilter] = useState('')

  const todayRecords = useMemo(() => {
    let records = filterByScope(getAttendanceByDate(dateFilter), (a) => a.employeeId)
    if (deptFilter) {
      const deptEmps = new Set(employees.filter((e) => e.departmentId === Number(deptFilter)).map((e) => e.id))
      records = records.filter((r) => deptEmps.has(r.employeeId))
    }
    return records
  }, [dateFilter, deptFilter])

  const stats = useMemo(() => {
    const present = todayRecords.filter((r) => r.status === 'Present' || r.status === 'Late').length
    const absent = todayRecords.filter((r) => r.status === 'Absent').length
    const late = todayRecords.filter((r) => r.status === 'Late').length
    const halfDay = todayRecords.filter((r) => r.status === 'Half Day').length
    return { present: present + late, absent, late, halfDay, total: todayRecords.length }
  }, [todayRecords])

  const getEmployeeName = (empId: number) => {
    const emp = employees.find((e) => e.id === empId)
    return emp ? `${emp.firstName} ${emp.lastName}` : `EMP-${empId}`
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        subtitle={`${dateFilter} · ${getScopeLabel()}`}
        actions={<Button size="sm">Manual Entry</Button>}
      />

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Present', value: stats.present, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Absent', value: stats.absent, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Late', value: stats.late, color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { label: 'Half Day', value: stats.halfDay, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Total', value: stats.total, color: 'text-gray-600', bg: 'bg-gray-50' },
        ].map((s) => (
          <Card key={s.label} padding="sm" className="text-center">
            <p className="text-sm text-gray-500 mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="flex gap-3 items-center">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-gray-300 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <Select
            options={[
              { value: '1', label: 'Executive' }, { value: '2', label: 'Human Resources' },
              { value: '3', label: 'Engineering' }, { value: '4', label: 'Product' },
              { value: '5', label: 'Marketing' }, { value: '6', label: 'Sales' },
              { value: '7', label: 'Finance' }, { value: '8', label: 'Operations' },
              { value: '9', label: 'Legal' }, { value: '10', label: 'Customer Support' },
            ]}
            placeholder="All Departments"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          />
          <span className="text-sm text-gray-500 ml-auto">{todayRecords.length} records</span>
        </div>
      </Card>

      {/* Attendance Table */}
      <Card padding="none">
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time In</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time Out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hours</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">OT</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remarks</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {todayRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">
                    {getEmployeeName(rec.employeeId)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{rec.timeIn ?? '—'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{rec.timeOut ?? '—'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{rec.hoursWorked}h</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {rec.overtime > 0 ? <span className="text-orange-600 font-medium">{rec.overtime}h</span> : '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={statusVariant[rec.status] ?? 'default'} size="sm">{rec.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{rec.remarks || '—'}</td>
                </tr>
              ))}
              {todayRecords.length === 0 && (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-500">No attendance records for this date</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
