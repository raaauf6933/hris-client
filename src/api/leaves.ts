// ── Leave API Service ──
// Types aligned with Prisma schema + NestJS backend responses
import { api } from './client';

// ── Enums ──

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled' | 'Withdrawn';
export type StepStatus = 'Pending' | 'Approved' | 'Rejected' | 'Skipped' | 'Escalated';
export type LeaveApplicableTo = 'All' | 'Male' | 'Female' | 'MarriedMale' | 'SoloParent';
export type HalfDayPeriod = 'AM' | 'PM';

// ── Leave Type ──

export interface LeaveType {
  id: string;
  name: string;
  code: string;
  isPaid: boolean;
  defaultDaysPerYear: number;
  maxCarryoverDays: number;
  requiresAttachment: boolean;
  applicableTo: LeaveApplicableTo;
  isMandatedByLaw: boolean;
  description?: string;
  isActive: boolean;
}

// ── Leave Balance ──

export interface LeaveBalance {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  year: number;
  initialBalance: number;
  earned: number;
  used: number;
  expired: number;
  adjusted: number;
  carriedOver: number;
  currentBalance: number;
  leaveType?: LeaveType;
}

// ── Approval Step ──

export interface LeaveApprovalStep {
  id: string;
  leaveRequestId: string;
  stepOrder: number;
  approverUserId?: string;
  approverRole?: string;
  status: StepStatus;
  comment?: string;
  decidedAt?: string;
  escalatedAt?: string;
  createdAt: string;
  approver?: {
    id: string;
    username: string;
    email: string;
  };
}

// ── Leave Request ──

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  halfDay: boolean;
  halfDayPeriod?: HalfDayPeriod;
  reason: string;
  status: LeaveStatus;
  approvedById?: string;
  approvedAt?: string;
  rejectionReason?: string;
  cancelledById?: string;
  cancelledAt?: string;
  isEmergency: boolean;
  createdAt: string;
  updatedAt: string;
  // Joined relations
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department?: { id: string; name: string };
  };
  leaveType?: LeaveType;
  approvalSteps?: LeaveApprovalStep[];
  approvedBy?: { id: string; username: string };
}

// ── Holiday ──

export interface Holiday {
  id: string;
  name: string;
  date: string;
  type: 'Regular' | 'SpecialNonWorking' | 'SpecialWorking';
  isRecurringYearly: boolean;
  applicableToAll: boolean;
  region?: string;
  description?: string;
  year: number;
}

// ── Query Params ──

export interface LeaveRequestQuery {
  status?: string;
  leaveTypeId?: string;
  year?: number;
  page?: number;
  limit?: number;
}

export interface LeaveBalanceQuery {
  employeeId?: string;
  year?: number;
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

// ── DTOs ──

export interface CreateLeaveRequestDto {
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  halfDay?: boolean;
  halfDayPeriod?: HalfDayPeriod;
  reason: string;
  isEmergency?: boolean;
}

export interface ApproveLeaveDto {
  comment?: string;
}

export interface RejectLeaveDto {
  reason: string;
}

export interface AdjustBalanceDto {
  employeeId: string;
  leaveTypeId: string;
  year: number;
  amount: number;
  reason: string;
}

// ── Employee Endpoints ──

export async function getMyBalances(params?: LeaveBalanceQuery): Promise<LeaveBalance[]> {
  return api.get('/leave/balances', params as Record<string, string | number | boolean | undefined>);
}

export async function getEmployeeBalances(employeeId: string, params?: LeaveBalanceQuery): Promise<LeaveBalance[]> {
  return api.get(`/leave/balances/${employeeId}`, params as Record<string, string | number | boolean | undefined>);
}

export async function getMyRequests(params?: LeaveRequestQuery): Promise<PaginatedResponse<LeaveRequest>> {
  return api.get('/leave/requests', params as Record<string, string | number | boolean | undefined>);
}

export async function getLeaveRequest(id: string): Promise<LeaveRequest> {
  return api.get(`/leave/requests/${id}`);
}

export async function createLeaveRequest(data: CreateLeaveRequestDto): Promise<LeaveRequest> {
  return api.post('/leave/requests', data);
}

export async function cancelLeaveRequest(id: string): Promise<void> {
  return api.delete(`/leave/requests/${id}`);
}

// ── Manager / HR Endpoints ──

export async function getPendingApprovals(): Promise<LeaveRequest[]> {
  return api.get('/leave/approvals/pending');
}

export async function approveRequest(id: string, data?: ApproveLeaveDto): Promise<void> {
  return api.post(`/leave/requests/${id}/approve`, data);
}

export async function rejectRequest(id: string, data: RejectLeaveDto): Promise<void> {
  return api.post(`/leave/requests/${id}/reject`, data);
}

export async function returnForRevision(id: string, comment?: string): Promise<void> {
  return api.post(`/leave/requests/${id}/return`, { comment });
}

export async function getAllRequests(params?: LeaveRequestQuery): Promise<PaginatedResponse<LeaveRequest>> {
  return api.get('/leave/requests/all', params as Record<string, string | number | boolean | undefined>);
}

// ── HR Admin Endpoints ──

export async function adjustBalance(data: AdjustBalanceDto): Promise<LeaveBalance> {
  return api.post('/leave/balances/adjust', data);
}

export async function adminOverride(id: string, action: 'approve' | 'reject', reason?: string): Promise<void> {
  return api.post(`/leave/requests/${id}/admin-override`, { action, reason });
}

// ── Leave Types & Holidays ──

export async function getLeaveTypes(): Promise<LeaveType[]> {
  return api.get('/leave/types');
}

export async function updateLeaveType(id: string, data: Partial<LeaveType>): Promise<LeaveType> {
  return api.patch(`/leave/types/${id}`, data);
}

export async function getHolidays(year?: number): Promise<Holiday[]> {
  return api.get('/leave/holidays', { year: year ?? new Date().getFullYear() });
}

// ── Calendar ──

export async function getLeaveCalendar(startDate: string, endDate: string): Promise<LeaveRequest[]> {
  return api.get('/leave/calendar', { startDate, endDate });
}
