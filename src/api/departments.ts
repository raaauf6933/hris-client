// ── Departments API Service ──
import { api } from './client';

// ── Types (aligned with backend response) ──

export interface DepartmentManager {
  id: string;
  firstName: string;
  lastName: string;
}

export interface DepartmentParent {
  id: string;
  name: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  budget?: string;
  costCenterCode?: string;
  parentDepartmentId?: string;
  parentDepartment?: DepartmentParent | null;
  manager?: DepartmentManager | null;
  _count: {
    employees: number;
  };
}

export interface DepartmentTreeNode extends Department {
  childDepartments?: DepartmentTreeNode[];
}

// ── API ──

export const departmentsApi = {
  /** Rich list with headcount, budget, manager */
  getAll: () => api.get<Department[]>('/departments'),

  /** Hierarchical tree: parent departments with nested children */
  getTree: () => api.get<DepartmentTreeNode[]>('/departments/tree'),

  /** Children of a specific department */
  getChildren: (parentId: string) =>
    api.get<Department[]>(`/departments/${parentId}/children`),
};
