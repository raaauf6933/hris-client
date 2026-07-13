import { useState } from 'react'
import {
  ArrowLeft,
  Users,
  Shield,
  Sliders,
  Building2,
  Briefcase,
  Clock,
} from 'lucide-react'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Modal from '../../components/Modal'
import TextField from '../../components/TextField'
import Select from '../../components/Select'
import { users } from '../../data/users'
import { departments } from '../../data/departments'

// ── Section definition ──

type AdminSection = 'home' | 'users' | 'roles' | 'departments' | 'positions' | 'employment-types' | 'config'

interface NavCard {
  key: AdminSection
  label: string
  description: string
  icon: React.ReactNode
  color: string
}

const navCards: NavCard[] = [
  {
    key: 'departments',
    label: 'Departments',
    description: 'Manage departments, sections, and organizational structure',
    icon: <Building2 size={28} />,
    color: 'bg-blue-50 border-blue-200 text-blue-600',
  },
  {
    key: 'positions',
    label: 'Positions',
    description: 'Define job titles, salary grades, and position hierarchy',
    icon: <Briefcase size={28} />,
    color: 'bg-purple-50 border-purple-200 text-purple-600',
  },
  {
    key: 'employment-types',
    label: 'Employment Types',
    description: 'Configure full-time, part-time, contract, and intern types',
    icon: <Clock size={28} />,
    color: 'bg-teal-50 border-teal-200 text-teal-600',
  },
  {
    key: 'users',
    label: 'User Management',
    description: 'Create and manage user accounts and employee links',
    icon: <Users size={28} />,
    color: 'bg-green-50 border-green-200 text-green-600',
  },
  {
    key: 'roles',
    label: 'Role Management',
    description: 'Define roles and access control across the system',
    icon: <Shield size={28} />,
    color: 'bg-amber-50 border-amber-200 text-amber-600',
  },
  {
    key: 'config',
    label: 'System Configuration',
    description: 'Company settings, work hours, password policies, and defaults',
    icon: <Sliders size={28} />,
    color: 'bg-gray-50 border-gray-200 text-gray-600',
  },
]

// ── Helpers ──

const roleColors: Record<string, 'danger' | 'warning' | 'info' | 'default'> = {
  admin: 'danger',
  hr: 'warning',
  manager: 'info',
  employee: 'default',
}

const statusColors: Record<string, 'success' | 'danger' | 'warning'> = {
  Active: 'success',
  Inactive: 'danger',
  Locked: 'warning',
}

// ── Section Components ──

function UsersSection() {
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">User Management</h2>
        <Button size="sm" onClick={() => setIsAddUserOpen(true)}>+ Add User</Button>
      </div>

      <Card padding="none">
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Username</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Login</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{u.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{u.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={roleColors[u.role] ?? 'default'} size="sm">{u.role.toUpperCase()}</Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={statusColors[u.status] ?? 'default'} size="sm">{u.status}</Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <Button variant="secondary" size="sm">Edit</Button>
                    <Button variant="danger" size="sm">Disable</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={isAddUserOpen} onClose={() => setIsAddUserOpen(false)} title="Add New User">
        <div className="space-y-4">
          <TextField label="Username" placeholder="Enter username" />
          <TextField label="Email" type="email" placeholder="email@company.com" />
          <Select label="Role" options={[
            { value: 'admin', label: 'System Administrator' },
            { value: 'hr', label: 'HR Administrator' },
            { value: 'manager', label: 'Manager' },
            { value: 'employee', label: 'Employee' },
          ]} placeholder="Select role" />
          <TextField label="Password" type="password" placeholder="Enter password" />
          <TextField label="Confirm Password" type="password" placeholder="Confirm password" />
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setIsAddUserOpen(false)}>Cancel</Button>
            <Button onClick={() => setIsAddUserOpen(false)}>Create User</Button>
          </div>
        </div>
      </Modal>
    </>
  )
}

function RolesSection() {
  return (
    <>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Role-Based Access Control</h2>
      <Card>
        <h3 className="text-base font-semibold text-gray-700 mb-4">System Roles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {([
            { role: 'System Administrator', desc: 'Full system access — manage users, roles, configuration, and all data', color: 'bg-red-50 border-red-200', count: users.filter((u) => u.role === 'admin').length },
            { role: 'HR Administrator', desc: 'Manage employees, leaves, attendance, documents, and payroll', color: 'bg-yellow-50 border-yellow-200', count: users.filter((u) => u.role === 'hr').length },
            { role: 'Manager / Supervisor', desc: 'View team data, approve leaves, manage attendance for direct reports', color: 'bg-blue-50 border-blue-200', count: users.filter((u) => u.role === 'manager').length },
            { role: 'Employee', desc: 'View own profile, submit leaves, view payslips, update personal info', color: 'bg-green-50 border-green-200', count: users.filter((u) => u.role === 'employee').length },
          ]).map((r) => (
            <div key={r.role} className={`p-4 rounded-lg border ${r.color}`}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-800">{r.role}</h3>
                <Badge variant="info" size="sm">{r.count} users</Badge>
              </div>
              <p className="text-sm text-gray-600">{r.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}

function DepartmentsSection() {
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Department Management</h2>
        <Button size="sm">+ Add Department</Button>
      </div>
      <Card padding="none">
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employees</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Budget</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {departments.map((d) => (
                <tr key={d.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600">{d.code}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{d.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{d.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{d.employeeCount}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${(d.budget / 1_000_000).toFixed(1)}M</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <Button variant="secondary" size="sm">Edit</Button>
                    <Button variant="danger" size="sm">Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}

function PositionsSection() {
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Position Management</h2>
        <Button size="sm">+ Add Position</Button>
      </div>
      <Card>
        <p className="text-gray-500 text-sm text-center py-8">
          Position management will be implemented here — define job titles, salary grades, and link positions to departments.
        </p>
      </Card>
    </>
  )
}

function EmploymentTypesSection() {
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Employment Types</h2>
        <Button size="sm">+ Add Type</Button>
      </div>
      <Card>
        <p className="text-gray-500 text-sm text-center py-8">
          Employment type configuration will be implemented here — define full-time, part-time, contract, intern, and other types.
        </p>
      </Card>
    </>
  )
}

function ConfigSection() {
  return (
    <>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">System Configuration</h2>
      <Card>
        <h3 className="text-base font-semibold text-gray-700 mb-4">Company Settings</h3>
        <div className="space-y-4 max-w-lg">
          {[
            { label: 'Company Name', value: 'Acme Corp Inc.' },
            { label: 'Default Currency', value: 'USD' },
            { label: 'Work Hours Per Day', value: '8' },
            { label: 'Password Expiry (days)', value: '90' },
            { label: 'Session Timeout (minutes)', value: '60' },
            { label: 'Max Login Attempts', value: '5' },
            { label: 'Leave Approval Required', value: 'Yes' },
            { label: 'Overtime Threshold (hours)', value: '8' },
          ].map((cfg) => (
            <div key={cfg.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <label className="text-sm font-medium text-gray-700">{cfg.label}</label>
              <input
                defaultValue={cfg.value}
                className="px-3 py-1.5 rounded-md border border-gray-300 text-sm shadow-sm w-48 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          ))}
          <div className="pt-4">
            <Button>Save Configuration</Button>
          </div>
        </div>
      </Card>
    </>
  )
}

// ── Section Router ──

const sectionContent: Record<Exclude<AdminSection, 'home'>, () => React.ReactNode> = {
  users: UsersSection,
  roles: RolesSection,
  departments: DepartmentsSection,
  positions: PositionsSection,
  'employment-types': EmploymentTypesSection,
  config: ConfigSection,
}

// ── Main View ──

export default function AdministrationView() {
  const [section, setSection] = useState<AdminSection>('home')

  // Section detail view
  if (section !== 'home') {
    const SectionComponent = sectionContent[section]

    return (
      <div className="space-y-6">
        <PageHeader
          title={
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSection('home')}
                className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors"
                title="Back to Administration"
              >
                <ArrowLeft size={18} className="text-gray-500" />
              </button>
              <span>Administration</span>
            </div>
          }
        />
        <SectionComponent />
      </div>
    )
  }

  // Landing page — card grid
  return (
    <div className="space-y-6">
      <PageHeader title="Administration" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {navCards.map((card) => (
          <button
            key={card.key}
            onClick={() => setSection(card.key)}
            className="text-left group"
          >
            <Card className="h-full transition-all duration-150 hover:shadow-md hover:-translate-y-0.5 cursor-pointer">
              <div className="flex flex-col gap-3">
                {/* Icon */}
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center border ${card.color}`}>
                  {card.icon}
                </div>

                {/* Text */}
                <div>
                  <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                    {card.label}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">{card.description}</p>
                </div>

                {/* Arrow hint */}
                <div className="flex justify-end">
                  <span className="text-xs text-gray-400 group-hover:text-blue-500 transition-colors flex items-center gap-1">
                    Manage
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            </Card>
          </button>
        ))}
      </div>
    </div>
  )
}
