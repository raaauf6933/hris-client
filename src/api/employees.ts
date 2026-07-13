// ── Employee API Service ──
import { api } from './client';

// ── Types (aligned with backend response) ──

export interface EmployeeAddress {
  id: string;
  employeeId: string;
  type: 'Permanent' | 'Current';
  street?: string;
  barangay?: string;
  cityMunicipality?: string;
  province?: string;
  region?: string;
  zipCode?: string;
  country: string;
  isPrimary: boolean;
}

export interface GovernmentId {
  id: string;
  employeeId: string;
  sssNumber?: string;
  philhealthNumber?: string;
  pagibigNumber?: string;
  tin?: string;
  umidNumber?: string;
  passportNumber?: string;
  driverLicenseNumber?: string;
  voterId?: string;
  prcLicenseNumber?: string;
  taxStatusCode?: string;
}

export interface EmergencyContact {
  id: string;
  employeeId: string;
  fullName: string;
  relationship: string;
  mobileNumber: string;
  homePhone?: string;
  email?: string;
  address?: string;
  isPrimary: boolean;
}

export interface Education {
  id: string;
  employeeId: string;
  level: string;
  schoolName: string;
  degreeCourse: string;
  yearStarted?: number;
  yearGraduated?: number;
  honors?: string;
}

export interface WorkHistory {
  id: string;
  employeeId: string;
  companyName: string;
  position: string;
  startDate: string;
  endDate: string;
  reasonForLeaving?: string;
  referenceName?: string;
  referenceContact?: string;
}

export interface EmployeeSkill {
  id: string;
  employeeId: string;
  skillName: string;
  proficiency: string;
  yearsExperience: number;
}

export interface Certification {
  id: string;
  employeeId: string;
  name: string;
  issuingOrganization: string;
  dateObtained: string;
  expiryDate?: string;
}

export interface EmployeeSalary {
  id: string;
  employeeId: string;
  basicSalary: string;
  hourlyRate?: string;
  allowances: string;
  taxableAllowances: string;
  effectiveDate: string;
  endDate?: string;
  changeReason: string;
  approvedById?: string;
}

export interface ShiftInfo {
  id: string;
  name: string;
  code: string;
  startTime: string;
  endTime: string;
  isNightShift: boolean;
  expectedHours: string;
}

export interface EmployeeShift {
  id: string;
  employeeId: string;
  shiftId: string;
  effectiveDate: string;
  endDate?: string;
  shift?: ShiftInfo;
}

export interface EmployeeDependent {
  id: string;
  employeeId: string;
  fullName: string;
  relationship: string;
  birthDate: string;
  isQualifiedDependent: boolean;
  isDisabled: boolean;
}

export interface EmployeeBenefit {
  id: string;
  employeeId: string;
  benefitType: string;
  enrolledAt: string;
  terminatedAt?: string;
  referenceNumber?: string;
  monthlyEmployeeShare: string;
  monthlyEmployerShare: string;
  provider?: string;
}

export interface EmploymentType {
  id: string;
  name: string;
  description?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export interface Position {
  id: string;
  title: string;
  code: string;
  departmentId?: string;
  salaryGradeId?: string;
  minSalary?: string;
  maxSalary?: string;
  description?: string;
}

export interface EmployeePosition {
  id: string;
  employeeId: string;
  positionId: string;
  departmentId: string;
  startDate: string;
  endDate?: string;
  isPrimary: boolean;
  changeReason?: string;
  position?: Position;
  department?: Department;
}

export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  nameExtension?: string;
  birthDate: string;
  birthPlace?: string;
  gender: 'Male' | 'Female';
  civilStatus: 'Single' | 'Married' | 'Widowed' | 'Separated' | 'Annulled';
  nationality: string;
  religion?: string;
  bloodType?: string;
  photoUrl?: string;
  personalEmail?: string;
  mobileNumber?: string;
  homePhone?: string;
  dateHired: string;
  dateRegularized?: string;
  dateResigned?: string;
  dateTerminated?: string;
  employmentTypeId: string;
  employmentStatus: 'Active' | 'OnLeave' | 'Suspended' | 'Resigned' | 'Terminated' | 'Retired';
  departmentId?: string;
  managerId?: string;
  reportsToId?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;

  // Relations (populated when included)
  employmentType?: EmploymentType;
  department?: Department;
  manager?: Employee;
  addresses?: EmployeeAddress[];
  governmentId?: GovernmentId;
  emergencyContacts?: EmergencyContact[];
  education?: Education[];
  dependents?: EmployeeDependent[];
  workHistory?: WorkHistory[];
  skills?: EmployeeSkill[];
  certifications?: Certification[];
  positions?: EmployeePosition[];
  salaries?: EmployeeSalary[];
  shifts?: EmployeeShift[];
  benefits?: EmployeeBenefit[];
  user?: {
    id: string;
    username: string;
    email: string;
    isActive: boolean;
    lastLoginAt?: string;
    userRoles?: { role: { id: string; name: string } }[];
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface EmployeeQueryParams {
  search?: string;
  departmentId?: string;
  employmentStatus?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ── API Functions ──

export async function getEmployees(params?: EmployeeQueryParams): Promise<PaginatedResponse<Employee>> {
  return api.get<PaginatedResponse<Employee>>('/employees', params as Record<string, string | number | boolean | undefined>);
}

export async function getEmployee(id: string): Promise<Employee> {
  return api.get<Employee>(`/employees/${id}`);
}

export async function createEmployee(data: Partial<Employee>): Promise<Employee> {
  return api.post<Employee>('/employees', data);
}

export async function updateEmployee(id: string, data: Partial<Employee>): Promise<Employee> {
  return api.patch<Employee>(`/employees/${id}`, data);
}

export async function deleteEmployee(id: string): Promise<Employee> {
  return api.delete<Employee>(`/employees/${id}`);
}

// ── Select/Dropdown APIs ──

export interface EmployeeSelectOption {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  department?: { id: string; name: string } | null;
}

export async function getEmployeesSelect(departmentId?: string): Promise<EmployeeSelectOption[]> {
  const params = departmentId ? { departmentId } : undefined;
  return api.get<EmployeeSelectOption[]>('/employees/select', params as Record<string, string | number | boolean | undefined>);
}

export interface DepartmentSelectOption {
  id: string;
  name: string;
  code: string;
}

export async function getDepartments(): Promise<DepartmentSelectOption[]> {
  return api.get<DepartmentSelectOption[]>('/departments');
}

export interface DepartmentTreeNode {
  id: string;
  name: string;
  code: string;
  childDepartments: DepartmentTreeNode[];
}

export async function getDepartmentsTree(): Promise<DepartmentTreeNode[]> {
  return api.get<DepartmentTreeNode[]>('/departments/tree');
}

export async function getDepartmentChildren(parentId: string): Promise<DepartmentSelectOption[]> {
  return api.get<DepartmentSelectOption[]>(`/departments/${parentId}/children`);
}

// ── Employment Types API ──

export interface EmploymentTypeSelectOption {
  id: string;
  name: string;
  description?: string;
}

export async function getEmploymentTypes(): Promise<EmploymentTypeSelectOption[]> {
  return api.get<EmploymentTypeSelectOption[]>('/employment-types');
}

// ── Positions API ──

export interface PositionSelectOption {
  id: string;
  title: string;
  code: string;
  departmentId?: string;
  department?: { id: string; name: string };
}

export async function getPositions(departmentId?: string): Promise<PositionSelectOption[]> {
  const params = departmentId ? { departmentId } : undefined;
  return api.get<PositionSelectOption[]>('/positions', params as Record<string, string | number | boolean | undefined>);
}
