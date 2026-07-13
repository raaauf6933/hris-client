import type { Position } from './types'

export const positions: Position[] = [
  // Executive
  { id: 1, title: 'Chief Executive Officer', code: 'CEO', departmentId: 1, grade: 'E1', minSalary: 300000, maxSalary: 500000, description: 'Highest-ranking executive' },
  { id: 2, title: 'Chief Technology Officer', code: 'CTO', departmentId: 1, grade: 'E1', minSalary: 250000, maxSalary: 400000, description: 'Technology strategy lead' },
  { id: 3, title: 'Chief Financial Officer', code: 'CFO', departmentId: 1, grade: 'E1', minSalary: 250000, maxSalary: 400000, description: 'Financial strategy lead' },
  { id: 4, title: 'Chief Operating Officer', code: 'COO', departmentId: 1, grade: 'E1', minSalary: 250000, maxSalary: 400000, description: 'Operations strategy lead' },
  // HR
  { id: 5, title: 'HR Director', code: 'HRD', departmentId: 2, grade: 'D1', minSalary: 150000, maxSalary: 220000, description: 'HR department head' },
  { id: 6, title: 'HR Manager', code: 'HRM', departmentId: 2, grade: 'M1', minSalary: 90000, maxSalary: 130000, description: 'HR team manager' },
  { id: 7, title: 'HR Specialist', code: 'HRS', departmentId: 2, grade: 'S1', minSalary: 50000, maxSalary: 80000, description: 'HR operations specialist' },
  { id: 8, title: 'Recruiter', code: 'REC', departmentId: 2, grade: 'S2', minSalary: 45000, maxSalary: 75000, description: 'Talent acquisition' },
  // Engineering
  { id: 9, title: 'VP Engineering', code: 'VPE', departmentId: 3, grade: 'D1', minSalary: 180000, maxSalary: 280000, description: 'Engineering department head' },
  { id: 10, title: 'Engineering Manager', code: 'EM', departmentId: 3, grade: 'M1', minSalary: 120000, maxSalary: 180000, description: 'Engineering team lead' },
  { id: 11, title: 'Senior Software Engineer', code: 'SSE', departmentId: 3, grade: 'S3', minSalary: 100000, maxSalary: 150000, description: 'Experienced engineer' },
  { id: 12, title: 'Software Engineer', code: 'SE', departmentId: 3, grade: 'S2', minSalary: 70000, maxSalary: 110000, description: 'Software developer' },
  { id: 13, title: 'Junior Software Engineer', code: 'JSE', departmentId: 3, grade: 'S1', minSalary: 45000, maxSalary: 75000, description: 'Entry-level engineer' },
  { id: 14, title: 'DevOps Engineer', code: 'DOE', departmentId: 3, grade: 'S2', minSalary: 80000, maxSalary: 130000, description: 'Infrastructure & CI/CD' },
  { id: 15, title: 'QA Engineer', code: 'QAE', departmentId: 3, grade: 'S1', minSalary: 50000, maxSalary: 85000, description: 'Quality assurance' },
  // Product
  { id: 16, title: 'VP Product', code: 'VPP', departmentId: 4, grade: 'D1', minSalary: 160000, maxSalary: 250000, description: 'Product department head' },
  { id: 17, title: 'Product Manager', code: 'PM', departmentId: 4, grade: 'M1', minSalary: 100000, maxSalary: 160000, description: 'Product strategy & roadmap' },
  { id: 18, title: 'Product Designer', code: 'PD', departmentId: 4, grade: 'S2', minSalary: 70000, maxSalary: 120000, description: 'UX/UI design' },
  // Marketing
  { id: 19, title: 'VP Marketing', code: 'VPM', departmentId: 5, grade: 'D1', minSalary: 150000, maxSalary: 240000, description: 'Marketing department head' },
  { id: 20, title: 'Marketing Manager', code: 'MM', departmentId: 5, grade: 'M1', minSalary: 90000, maxSalary: 140000, description: 'Marketing team lead' },
  { id: 21, title: 'Marketing Specialist', code: 'MS', departmentId: 5, grade: 'S1', minSalary: 45000, maxSalary: 75000, description: 'Marketing operations' },
  // Sales
  { id: 22, title: 'VP Sales', code: 'VPS', departmentId: 6, grade: 'D1', minSalary: 150000, maxSalary: 250000, description: 'Sales department head' },
  { id: 23, title: 'Sales Manager', code: 'SM', departmentId: 6, grade: 'M1', minSalary: 90000, maxSalary: 140000, description: 'Sales team lead' },
  { id: 24, title: 'Account Executive', code: 'AE', departmentId: 6, grade: 'S2', minSalary: 60000, maxSalary: 110000, description: 'Client account management' },
  { id: 25, title: 'Sales Representative', code: 'SR', departmentId: 6, grade: 'S1', minSalary: 40000, maxSalary: 75000, description: 'Sales operations' },
  // Finance
  { id: 26, title: 'VP Finance', code: 'VPF', departmentId: 7, grade: 'D1', minSalary: 160000, maxSalary: 250000, description: 'Finance department head' },
  { id: 27, title: 'Finance Manager', code: 'FM', departmentId: 7, grade: 'M1', minSalary: 100000, maxSalary: 150000, description: 'Finance team lead' },
  { id: 28, title: 'Accountant', code: 'ACC', departmentId: 7, grade: 'S2', minSalary: 55000, maxSalary: 90000, description: 'Accounting & reconciliation' },
  { id: 29, title: 'Payroll Specialist', code: 'PAY', departmentId: 7, grade: 'S1', minSalary: 45000, maxSalary: 75000, description: 'Payroll processing' },
  // Operations
  { id: 30, title: 'VP Operations', code: 'VPO', departmentId: 8, grade: 'D1', minSalary: 140000, maxSalary: 220000, description: 'Operations department head' },
  { id: 31, title: 'Operations Manager', code: 'OM', departmentId: 8, grade: 'M1', minSalary: 85000, maxSalary: 130000, description: 'Operations team lead' },
  { id: 32, title: 'IT Support Specialist', code: 'ITS', departmentId: 8, grade: 'S1', minSalary: 45000, maxSalary: 70000, description: 'IT helpdesk & support' },
  { id: 33, title: 'Facilities Coordinator', code: 'FAC', departmentId: 8, grade: 'S1', minSalary: 40000, maxSalary: 65000, description: 'Office & facilities management' },
  // Legal
  { id: 34, title: 'General Counsel', code: 'GC', departmentId: 9, grade: 'D1', minSalary: 180000, maxSalary: 280000, description: 'Legal department head' },
  { id: 35, title: 'Legal Counsel', code: 'LC', departmentId: 9, grade: 'M1', minSalary: 110000, maxSalary: 170000, description: 'Legal advisory' },
  { id: 36, title: 'Compliance Officer', code: 'CO', departmentId: 9, grade: 'S2', minSalary: 70000, maxSalary: 110000, description: 'Regulatory compliance' },
  // Customer Support
  { id: 37, title: 'VP Support', code: 'VPSUP', departmentId: 10, grade: 'D1', minSalary: 130000, maxSalary: 200000, description: 'Support department head' },
  { id: 38, title: 'Support Manager', code: 'SMGR', departmentId: 10, grade: 'M1', minSalary: 80000, maxSalary: 120000, description: 'Support team lead' },
  { id: 39, title: 'Support Agent', code: 'SA', departmentId: 10, grade: 'S1', minSalary: 35000, maxSalary: 60000, description: 'Customer support agent' },
]

export function getPositionsByDepartment(departmentId: number): Position[] {
  return positions.filter((p) => p.departmentId === departmentId)
}

export function getPositionById(id: number): Position | undefined {
  return positions.find((p) => p.id === id)
}
