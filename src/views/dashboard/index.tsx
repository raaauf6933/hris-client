import { Users, UserCheck, CalendarX, Building2, ClipboardList, Banknote } from 'lucide-react'
import { employees } from '../../data/employees'
import { departments } from '../../data/departments'
import { leaveRequests } from '../../data/leaves'
import { payrollRecords } from '../../data/payroll'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import PageHeader from '../../components/PageHeader'

const statConfig = [
  { label: 'Total Employees', getValue: () => employees.length, icon: <Users size={18} />, accent: '#1677ff', bg: '#e6f4ff' },
  { label: 'Active', getValue: () => employees.filter((e) => e.employmentStatus === 'Active').length, icon: <UserCheck size={18} />, accent: '#52c41a', bg: '#f6ffed' },
  { label: 'On Leave', getValue: () => employees.filter((e) => e.employmentStatus === 'On Leave').length, icon: <CalendarX size={18} />, accent: '#faad14', bg: '#fffbe6' },
  { label: 'Departments', getValue: () => departments.length, icon: <Building2 size={18} />, accent: '#722ed1', bg: '#f9f0ff' },
  { label: 'Pending Leaves', getValue: () => leaveRequests.filter((l) => l.status === 'Pending').length, icon: <ClipboardList size={18} />, accent: '#fa8c16', bg: '#fff7e6' },
  { label: 'Payroll (Jul)', getValue: () => {
    const latest = payrollRecords.filter((p) => p.period === '2026-07-01')
    return `$${(latest.reduce((a, p) => a + p.netPay, 0) / 1000).toFixed(0)}K`
  }, icon: <Banknote size={18} />, accent: '#13c2c2', bg: '#e6fffb' },
]

const deptBreakdown = departments
  .map((d) => ({
    ...d,
    count: employees.filter((e) => e.departmentId === d.id).length,
  }))
  .sort((a, b) => b.count - a.count)

const recentHires = employees
  .sort((a, b) => b.hireDate.localeCompare(a.hireDate))
  .slice(0, 8)

export default function DashboardView() {
  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Welcome back, Admin. Here's what's happening today." />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statConfig.map((stat) => (
          <Card key={stat.label} padding="sm" className="hover:shadow-md transition-shadow duration-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[12px] text-[#8c8c8c] mb-1 uppercase tracking-wide font-medium">{stat.label}</p>
                <p className="text-2xl font-semibold text-[#262626] tracking-tight">{stat.getValue()}</p>
              </div>
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: stat.bg, color: stat.accent }}
              >
                {stat.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Breakdown */}
        <Card title="Department Breakdown">
          <div className="space-y-4">
            {deptBreakdown.map((d) => {
              const pct = Math.round((d.count / employees.length) * 100)
              return (
                <div key={d.id}>
                  <div className="flex justify-between text-[13px] mb-1.5">
                    <span className="text-[#262626]">{d.name}</span>
                    <span className="text-[#8c8c8c] tabular-nums">{d.count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-[#f0f0f0] rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: d.id <= 3 ? '#1677ff' : d.id <= 6 ? '#52c41a' : '#faad14',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Recent Hires */}
        <Card title="Recent Hires">
          <div className="space-y-0">
            {recentHires.map((emp, idx) => {
              const dept = departments.find((d) => d.id === emp.departmentId)
              return (
                <div
                  key={emp.id}
                  className={`flex items-center gap-3 py-2.5 ${
                    idx < recentHires.length - 1 ? 'border-b border-[#f0f0f0]' : ''
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-linear-to-br from-[#1677ff] to-[#69b1ff] flex items-center justify-center text-white text-[13px] font-semibold shrink-0">
                    {emp.firstName[0]}{emp.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[#262626] truncate">
                      {emp.firstName} {emp.lastName}
                    </p>
                    <p className="text-[12px] text-[#8c8c8c]">
                      {dept?.name ?? 'N/A'} &middot; {emp.hireDate}
                    </p>
                  </div>
                  <Badge variant="processing" size="sm">New</Badge>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
