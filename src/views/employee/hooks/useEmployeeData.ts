import { useState, useEffect, useCallback } from 'react'
import type { Employee } from '../components/EmployeeRow'

export function useEmployeeData() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEmployees = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      // TODO: Replace with actual API call
      const response = await new Promise<Employee[]>((resolve) =>
        setTimeout(
          () =>
            resolve([
              { id: 1, name: 'John Doe', email: 'john@example.com', department: 'Engineering', salary: 85000 },
              { id: 2, name: 'Jane Smith', email: 'jane@example.com', department: 'Marketing', salary: 72000 },
            ]),
          500
        )
      )
      setEmployees(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch employees')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchEmployees()
  }, [fetchEmployees])

  const updateSalary = useCallback(async (employeeId: number, newSalary: number) => {
    // TODO: Replace with actual API call
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === employeeId ? { ...emp, salary: newSalary } : emp
      )
    )
  }, [])

  const deleteEmployee = useCallback(async (employeeId: number) => {
    // TODO: Replace with actual API call
    setEmployees((prev) => prev.filter((emp) => emp.id !== employeeId))
  }, [])

  return {
    employees,
    isLoading,
    error,
    refetch: fetchEmployees,
    updateSalary,
    deleteEmployee,
  }
}
