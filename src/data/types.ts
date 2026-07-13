// ── Shared Types ──

export interface Employee {
  id: number
  employeeId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  gender: 'Male' | 'Female' | 'Other'
  maritalStatus: 'Single' | 'Married' | 'Divorced' | 'Widowed'
  nationality: string
  address: string
  city: string
  state: string
  zipCode: string
  departmentId: number
  positionId: number
  managerId: number | null
  hireDate: string
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Intern'
  employmentStatus: 'Active' | 'On Leave' | 'Terminated' | 'Resigned'
  salary: number
  bankName: string
  bankAccount: string
  taxId: string
  emergencyContactName: string
  emergencyContactPhone: string
  emergencyContactRelation: string
  avatar: string
}

export interface Department {
  id: number
  name: string
  code: string
  description: string
  managerId: number | null
  parentDepartmentId: number | null
  employeeCount: number
  budget: number
}

export interface Position {
  id: number
  title: string
  code: string
  departmentId: number
  grade: string
  minSalary: number
  maxSalary: number
  description: string
}

export interface User {
  id: number
  employeeId: number | null
  username: string
  email: string
  role: 'admin' | 'hr' | 'manager' | 'employee'
  status: 'Active' | 'Inactive' | 'Locked'
  lastLogin: string | null
  createdAt: string
}

export interface LeaveType {
  id: number
  name: string
  code: string
  daysPerYear: number
  paid: boolean
  description: string
}

export interface LeaveBalance {
  employeeId: number
  leaveTypeId: number
  total: number
  used: number
  remaining: number
}

export interface LeaveRequest {
  id: number
  employeeId: number
  leaveTypeId: number
  startDate: string
  endDate: string
  totalDays: number
  reason: string
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled'
  approvedBy: number | null
  appliedDate: string
  comments: string
}

export interface Attendance {
  id: number
  employeeId: number
  date: string
  timeIn: string | null
  timeOut: string | null
  status: 'Present' | 'Absent' | 'Late' | 'Half Day' | 'Holiday' | 'Weekend'
  hoursWorked: number
  overtime: number
  remarks: string
}

export interface Document {
  id: number
  employeeId: number
  name: string
  category: 'Contract' | 'ID' | 'Certificate' | 'Tax' | 'Other'
  fileName: string
  fileSize: number
  uploadedBy: number
  uploadedDate: string
  expiryDate: string | null
  status: 'Active' | 'Expired' | 'Archived'
}

export interface AuditLog {
  id: number
  userId: number
  action: string
  module: string
  details: string
  ipAddress: string
  timestamp: string
}

export interface Notification {
  id: number
  userId: number
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  read: boolean
  timestamp: string
  link: string | null
}
