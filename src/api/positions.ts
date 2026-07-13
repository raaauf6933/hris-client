// ── Positions API Service ──
import { api } from './client';

// ── Types (aligned with backend response) ──

export interface PositionDepartment {
  id: string;
  name: string;
}

export interface SalaryGrade {
  id: string;
  name: string;
}

export interface Position {
  id: string;
  title: string;
  code: string;
  departmentId?: string;
  minSalary?: string;
  maxSalary?: string;
  description?: string;
  department?: PositionDepartment | null;
  salaryGrade?: SalaryGrade | null;
  _count: {
    employeePositions: number;
  };
}

// ── API ──

export const positionsApi = {
  /** All positions, optionally filtered by department */
  getAll: (departmentId?: string) =>
    api.get<Position[]>('/positions', departmentId ? { departmentId } : undefined),
};
