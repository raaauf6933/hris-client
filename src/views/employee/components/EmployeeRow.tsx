import Button from '../../../components/Button'

export interface Employee {
  id: number
  name: string
  email: string
  department: string
  salary: number
}

interface EmployeeRowProps {
  employee: Employee
  onEdit: (employee: Employee) => void
  onDelete: (id: number) => void
}

export default function EmployeeRow({
  employee,
  onEdit,
  onDelete,
}: EmployeeRowProps) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {employee.name}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        {employee.email}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        {employee.department}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        ${employee.salary.toLocaleString()}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
        <Button variant="secondary" size="sm" onClick={() => onEdit(employee)}>
          Edit
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(employee.id)}
        >
          Delete
        </Button>
      </td>
    </tr>
  )
}
