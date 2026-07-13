import type { Department } from './types'

export const departments: Department[] = [
  { id: 1, name: 'Executive', code: 'EXEC', description: 'Executive leadership', managerId: 1, parentDepartmentId: null, employeeCount: 8, budget: 2500000 },
  { id: 2, name: 'Human Resources', code: 'HR', description: 'People operations & talent management', managerId: 7, parentDepartmentId: null, employeeCount: 25, budget: 1200000 },
  { id: 3, name: 'Engineering', code: 'ENG', description: 'Software development & infrastructure', managerId: 15, parentDepartmentId: null, employeeCount: 180, budget: 15000000 },
  { id: 4, name: 'Product', code: 'PROD', description: 'Product management & design', managerId: 42, parentDepartmentId: null, employeeCount: 45, budget: 3800000 },
  { id: 5, name: 'Marketing', code: 'MKT', description: 'Brand, growth & communications', managerId: 55, parentDepartmentId: null, employeeCount: 50, budget: 4200000 },
  { id: 6, name: 'Sales', code: 'SALES', description: 'Revenue generation & client relations', managerId: 68, parentDepartmentId: null, employeeCount: 120, budget: 9500000 },
  { id: 7, name: 'Finance', code: 'FIN', description: 'Accounting, budgeting & payroll', managerId: 92, parentDepartmentId: null, employeeCount: 35, budget: 2200000 },
  { id: 8, name: 'Operations', code: 'OPS', description: 'Facilities, IT support & logistics', managerId: 105, parentDepartmentId: null, employeeCount: 55, budget: 3100000 },
  { id: 9, name: 'Legal', code: 'LEGAL', description: 'Legal affairs & compliance', managerId: 118, parentDepartmentId: null, employeeCount: 15, budget: 1800000 },
  { id: 10, name: 'Customer Support', code: 'CS', description: 'Client assistance & issue resolution', managerId: 125, parentDepartmentId: null, employeeCount: 80, budget: 3500000 },
]
