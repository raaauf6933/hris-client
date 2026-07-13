// ── Route Configuration ──
// Single source of truth for all routes, roles, and sidebar navigation
import type { ReactNode } from 'react'
import {
  LayoutDashboard, Users, Building2, CalendarCheck, Clock,
  FileText, DollarSign, BarChart3, Settings, Shield,
} from 'lucide-react'
import type { User } from './types'
import DashboardView from '../views/dashboard'
import EmployeeView from '../views/employee'
import EmployeeCreateView from '../views/employee/EmployeeCreate'
import EmployeeDetailView from '../views/employee/EmployeeDetail'
import OrganizationView from '../views/organization'
import LeaveView from '../views/leave'
import AttendanceView from '../views/attendance'
import DocumentsView from '../views/documents'
import PayrollView from '../views/payroll'
import ReportsView from '../views/reports'
import AdministrationView from '../views/administration'
import AuditView from '../views/audit'

export interface RouteConfig {
  path: string
  label: string
  icon: ReactNode
  view: () => ReactNode
  roles: User['role'][]
  /** Hidden routes won't appear in sidebar navigation */
  hideFromNav?: boolean
}

export const routeConfig: RouteConfig[] = [
  {
    path: '/', label: 'Dashboard', icon: <LayoutDashboard size={18} />,
    view: DashboardView, roles: ['admin', 'hr', 'manager', 'employee'],
  },
  {
    path: '/employees', label: 'Employees', icon: <Users size={18} />,
    view: EmployeeView, roles: ['admin', 'hr'],
  },
  {
    path: '/employees/new', label: 'Add Employee', icon: <Users size={18} />,
    view: EmployeeCreateView, roles: ['admin', 'hr'], hideFromNav: true,
  },
  {
    path: '/employees/:id', label: 'Employee Detail', icon: <Users size={18} />,
    view: EmployeeDetailView, roles: ['admin', 'hr'], hideFromNav: true,
  },
  {
    path: '/organization', label: 'Organization', icon: <Building2 size={18} />,
    view: OrganizationView, roles: ['admin', 'hr', 'manager'],
  },
  {
    path: '/leave', label: 'Leave', icon: <CalendarCheck size={18} />,
    view: LeaveView, roles: ['admin', 'hr', 'manager', 'employee'],
  },
  {
    path: '/attendance', label: 'Attendance', icon: <Clock size={18} />,
    view: AttendanceView, roles: ['admin', 'hr', 'manager', 'employee'],
  },
  {
    path: '/documents', label: 'Documents', icon: <FileText size={18} />,
    view: DocumentsView, roles: ['admin', 'hr', 'manager', 'employee'],
  },
  {
    path: '/payroll', label: 'Payroll', icon: <DollarSign size={18} />,
    view: PayrollView, roles: ['admin', 'hr', 'employee'],
  },
  {
    path: '/reports', label: 'Reports', icon: <BarChart3 size={18} />,
    view: ReportsView, roles: ['admin', 'hr'],
  },
  {
    path: '/administration', label: 'Administration', icon: <Settings size={18} />,
    view: AdministrationView, roles: ['admin'],
  },
  {
    path: '/audit', label: 'Audit Log', icon: <Shield size={18} />,
    view: AuditView, roles: ['admin', 'hr'],
  },
]

/** Get routes filtered by the user's role */
export function getRoutesForRole(role: User['role']): RouteConfig[] {
  return routeConfig.filter((r) => r.roles.includes(role))
}
