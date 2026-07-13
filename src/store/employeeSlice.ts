import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import {
  getEmployees,
  getEmployee,
  createEmployee as apiCreateEmployee,
  updateEmployee as apiUpdateEmployee,
  deleteEmployee as apiDeleteEmployee,
  getDepartments,
  getEmployeesSelect,
  getEmploymentTypes,
  type Employee,
  type EmployeeQueryParams,
  type DepartmentSelectOption,
  type EmployeeSelectOption,
} from '../api/employees'

// ── Types ──

interface EmployeeListState {
  data: Employee[]
  total: number
  page: number
  totalPages: number
  loading: boolean
  error: string | null
}

interface EmployeeDetailState {
  data: Employee | null
  loading: boolean
  error: string | null
}

interface EmployeeState {
  list: EmployeeListState
  detail: EmployeeDetailState
  departments: DepartmentSelectOption[]
  managers: EmployeeSelectOption[]
  employmentTypes: { id: string; name: string }[]
  saving: boolean
  filters: {
    search: string
    departmentId: string
    employmentStatus: string
  }
}

const initialList: EmployeeListState = {
  data: [], total: 0, page: 1, totalPages: 0, loading: false, error: null,
}

const initialState: EmployeeState = {
  list: initialList,
  detail: { data: null, loading: false, error: null },
  departments: [],
  managers: [],
  employmentTypes: [],
  saving: false,
  filters: { search: '', departmentId: '', employmentStatus: '' },
}

// ── Async Thunks ──

export const fetchEmployees = createAsyncThunk(
  'employee/fetchList',
  async (params: EmployeeQueryParams) => {
    return await getEmployees(params)
  },
)

export const fetchEmployee = createAsyncThunk(
  'employee/fetchDetail',
  async (id: string) => {
    return await getEmployee(id)
  },
)

export const createNewEmployee = createAsyncThunk(
  'employee/create',
  async (data: Parameters<typeof apiCreateEmployee>[0]) => {
    return await apiCreateEmployee(data)
  },
)

export const updateExistingEmployee = createAsyncThunk(
  'employee/update',
  async ({ id, data }: { id: string; data: Partial<Employee> }) => {
    return await apiUpdateEmployee(id, data)
  },
)

export const removeEmployee = createAsyncThunk(
  'employee/delete',
  async (id: string) => {
    return await apiDeleteEmployee(id)
  },
)

export const fetchDepartments = createAsyncThunk(
  'employee/fetchDepartments',
  async () => {
    return await getDepartments()
  },
)

export const fetchManagers = createAsyncThunk(
  'employee/fetchManagers',
  async () => {
    return await getEmployeesSelect()
  },
)

export const fetchEmpTypes = createAsyncThunk(
  'employee/fetchEmpTypes',
  async () => {
    return await getEmploymentTypes()
  },
)

// ── Slice ──

const employeeSlice = createSlice({
  name: 'employee',
  initialState,
  reducers: {
    setFilter(state, action: PayloadAction<{ key: string; value: string }>) {
      const { key, value } = action.payload
      ;(state.filters as Record<string, string>)[key] = value
      state.list.page = 1
    },
    setPage(state, action: PayloadAction<number>) {
      state.list.page = action.payload
    },
    clearDetail(state) {
      state.detail = { data: null, loading: false, error: null }
    },
  },
  extraReducers: (builder) => {
    // ── Fetch List ──
    builder
      .addCase(fetchEmployees.pending, (state) => { state.list.loading = true; state.list.error = null })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.list.loading = false
        state.list.data = action.payload.data
        state.list.total = action.payload.meta.total
        state.list.totalPages = action.payload.meta.totalPages
        state.list.page = action.payload.meta.page
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.list.loading = false
        state.list.error = action.error.message || 'Failed to fetch'
      })

    // ── Fetch Detail ──
    builder
      .addCase(fetchEmployee.pending, (state) => { state.detail.loading = true; state.detail.error = null })
      .addCase(fetchEmployee.fulfilled, (state, action) => {
        state.detail.loading = false
        state.detail.data = action.payload
      })
      .addCase(fetchEmployee.rejected, (state, action) => {
        state.detail.loading = false
        state.detail.error = action.error.message || 'Failed to load employee'
      })

    // ── Create ──
    builder
      .addCase(createNewEmployee.pending, (state) => { state.saving = true })
      .addCase(createNewEmployee.fulfilled, (state) => { state.saving = false })
      .addCase(createNewEmployee.rejected, (state) => { state.saving = false })

    // ── Update ──
    builder
      .addCase(updateExistingEmployee.pending, (state) => { state.saving = true })
      .addCase(updateExistingEmployee.fulfilled, (state, action) => {
        state.saving = false
        state.detail.data = action.payload
        // Update in list too
        const idx = state.list.data.findIndex((e) => e.id === action.payload.id)
        if (idx >= 0) state.list.data[idx] = action.payload
      })
      .addCase(updateExistingEmployee.rejected, (state) => { state.saving = false })

    // ── Delete ──
    builder
      .addCase(removeEmployee.fulfilled, (state, action) => {
        state.list.data = state.list.data.filter((e) => e.id !== action.payload.id)
        state.list.total--
      })

    // ── Dropdowns ──
    builder
      .addCase(fetchDepartments.fulfilled, (state, action) => { state.departments = action.payload })
      .addCase(fetchManagers.fulfilled, (state, action) => { state.managers = action.payload })
      .addCase(fetchEmpTypes.fulfilled, (state, action) => { state.employmentTypes = action.payload })
  },
})

export const { setFilter, setPage, clearDetail } = employeeSlice.actions
export default employeeSlice.reducer
