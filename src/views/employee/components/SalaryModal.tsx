import { useState } from 'react'
import Button from '../../../components/Button'
import TextField from '../../../components/TextField'

interface SalaryModalProps {
  employeeName: string
  currentSalary: number
  onSave: (newSalary: number) => void
  onClose: () => void
}

export default function SalaryModal({
  employeeName,
  currentSalary,
  onSave,
  onClose,
}: SalaryModalProps) {
  const [salary, setSalary] = useState(String(currentSalary))
  const [error, setError] = useState('')

  const handleSubmit = () => {
    const parsed = Number(salary)
    if (isNaN(parsed) || parsed <= 0) {
      setError('Please enter a valid positive number')
      return
    }
    onSave(parsed)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Update Salary - {employeeName}
        </h2>
        <TextField
          label="New Salary"
          type="number"
          value={salary}
          onChange={(e) => {
            setSalary(e.target.value)
            setError('')
          }}
          error={error}
        />
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Save</Button>
        </div>
      </div>
    </div>
  )
}
