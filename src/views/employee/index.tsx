import { useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import TextField from '../../components/TextField'
import Select from '../../components/Select'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import { type Employee, type EmployeeQueryParams } from '../../api/employees'
import { getScopeLabel } from '../../data/dataScope'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  fetchEmployees,
  fetchDepartments,
  removeEmployee,
  setFilter,
  setPage,
} from '../../store/employeeSlice'

const statusVariant: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
  Active: 'success', OnLeave: 'warning', Suspended: 'warning',
  Terminated: 'danger', Resigned: 'danger', Retired: 'info',
}

export default function EmployeeView() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const { data: employees, total, totalPages, page, loading, error } = useAppSelector((s) => s.employee.list)
  const { search, departmentId, employmentStatus } = useAppSelector((s) => s.employee.filters)
  const departments = useAppSelector((s) => s.employee.departments)

  // Load departments on mount
  useEffect(() => { dispatch(fetchDepartments()) }, [dispatch])

  // Fetch employees when filters/page change
  const doFetch = useCallback(() => {
    const params: EmployeeQueryParams = {
      page, limit: 20, sortBy: 'lastName', sortOrder: 'asc',
    }
    if (search) params.search = search
    if (departmentId) params.departmentId = departmentId
    if (employmentStatus) params.employmentStatus = employmentStatus
    dispatch(fetchEmployees(params))
  }, [dispatch, page, search, departmentId, employmentStatus])

  useEffect(() => { doFetch() }, [doFetch])

  const handleDeactivate = async (emp: Employee) => {
    if (!confirm(`Deactivate ${emp.firstName} ${emp.lastName}?`)) return
    await dispatch(removeEmployee(emp.id))
  }

  const formatDate = (d: string) => d ? new Date(d).toLocaleDateString() : 'N/A'

  return (
    <div className="space-y-4">
      <PageHeader
        title="Employees"
        subtitle={`${total} employees · ${getScopeLabel()}`}
        actions={<Button size="sm" onClick={() => navigate('/employees/new')}>+ Add Employee</Button>}
      />

      <Card padding="sm">
        <div className="flex flex-wrap gap-3">
          <TextField placeholder="Search name, code, email..." className="w-64"
            value={search} onChange={(e) => dispatch(setFilter({ key: 'search', value: e.target.value }))} />
          <Select placeholder="All Departments"
            options={departments.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }))}
            value={departmentId} onChange={(e) => dispatch(setFilter({ key: 'departmentId', value: e.target.value }))} />
          <Select placeholder="All Statuses"
            options={['Active','OnLeave','Suspended','Resigned','Terminated'].map((v) => ({ value: v, label: v }))}
            value={employmentStatus} onChange={(e) => dispatch(setFilter({ key: 'employmentStatus', value: e.target.value }))} />
          <span className="text-sm text-gray-500 self-center ml-auto">{loading ? 'Loading...' : `${total} results`}</span>
        </div>
      </Card>

      {error && (
        <Card padding="sm"><div className="text-red-600 text-sm flex items-center gap-2">
          <span>⚠ {error}</span><Button variant="secondary" size="sm" onClick={doFetch}>Retry</Button>
        </div></Card>
      )}

      <Card padding="none">
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hire Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading && employees.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-500">No employees match your filters</td></tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/employees/${emp.id}`)}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">{emp.employeeCode}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                      {emp.firstName} {emp.middleName ? `${emp.middleName} ` : ''}{emp.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{emp.personalEmail || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{emp.department?.name ?? 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={statusVariant[emp.employmentStatus] ?? 'default'} size="sm">{emp.employmentStatus}</Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{formatDate(emp.dateHired)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/employees/${emp.id}`) }}>View</Button>
                      <Button variant="danger" size="sm" onClick={(e) => { e.stopPropagation(); handleDeactivate(emp) }}>Deactivate</Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 bg-gray-50 border-t">
            <span className="text-sm text-gray-600">Page {page} of {totalPages} ({total} total)</span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => dispatch(setPage(page - 1))}>Previous</Button>
              <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => dispatch(setPage(page + 1))}>Next</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
