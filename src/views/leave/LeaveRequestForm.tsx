import { useState, useMemo } from 'react'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import TextField from '../../components/TextField'
import Select from '../../components/Select'
import Badge from '../../components/Badge'
import { leaveTypes as mockLeaveTypes, getLeaveBalanceForEmployee } from '../../data/leaves'
import { getCurrentEmployeeId } from '../../data/dataScope'
import type { LeaveType, LeaveBalance, CreateLeaveRequestDto } from '../../api/leaves'

interface LeaveRequestFormProps {
  open: boolean
  onClose: () => void
  onSubmit: (data: CreateLeaveRequestDto) => void
  /** Real leave types from API (with UUIDs). Falls back to mock if not provided. */
  leaveTypes?: LeaveType[]
  /** Real balances from API. Falls back to mock if not provided. */
  balances?: LeaveBalance[]
}

export default function LeaveRequestForm({ open, onClose, onSubmit, leaveTypes, balances }: LeaveRequestFormProps) {
  const employeeId = getCurrentEmployeeId()
  const [leaveTypeId, setLeaveTypeId] = useState<string>('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isHalfDay, setIsHalfDay] = useState(false)
  const [halfDayPeriod, setHalfDayPeriod] = useState<'AM' | 'PM'>('AM')
  const [reason, setReason] = useState('')
  const [isEmergency, setIsEmergency] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Use API leave types if provided, otherwise fall back to mock (mapped to API shape)
  const allLeaveTypes: LeaveType[] = useMemo(() => {
    if (leaveTypes && leaveTypes.length > 0) return leaveTypes
    return mockLeaveTypes.map((lt) => ({
      id: String(lt.id),
      name: lt.name,
      code: lt.code,
      isPaid: lt.paid,
      defaultDaysPerYear: lt.daysPerYear,
      isActive: true,
      isMandatedByLaw: false,
      maxCarryoverDays: 0,
      requiresAttachment: false,
      applicableTo: 'All' as const,
      description: lt.description,
    }))
  }, [leaveTypes])

  // Selected leave type details
  const selectedType = useMemo(
    () => allLeaveTypes.find((lt) => String(lt.id) === leaveTypeId),
    [allLeaveTypes, leaveTypeId],
  )

  // Check balance: use API balances if available, else mock
  const balance = useMemo(() => {
    if (!leaveTypeId) return null
    // Try API balances first
    if (balances && balances.length > 0) {
      return balances.find((b) => b.leaveTypeId === leaveTypeId) ?? null
    }
    // Fallback to mock
    if (!employeeId) return null
    const mockBals = getLeaveBalanceForEmployee(employeeId)
    const found = mockBals.find((b) => b.leaveTypeId === Number(leaveTypeId))
    return found ? { currentBalance: found.remaining, initialBalance: found.total, used: found.used, leaveTypeId: String(found.leaveTypeId) } as any : null
  }, [employeeId, leaveTypeId, balances])

  // Calculate total days (excluding weekends)
  const calculatedDays = useMemo(() => {
    if (!startDate || !endDate) return 0
    const start = new Date(startDate)
    const end = new Date(endDate)
    if (end < start) return 0
    let count = 0
    const cur = new Date(start)
    while (cur <= end) {
      const day = cur.getDay()
      if (day !== 0 && day !== 6) count++ // exclude Sun(0) and Sat(6)
      cur.setDate(cur.getDate() + 1)
    }
    return isHalfDay ? count - 0.5 : count
  }, [startDate, endDate, isHalfDay])

  const validate = (): boolean => {
    const errs: Record<string, string> = {}
    if (!leaveTypeId) errs.leaveType = 'Select a leave type'
    if (!startDate) errs.startDate = 'Start date is required'
    if (!endDate) errs.endDate = 'End date is required'
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      errs.endDate = 'End date must be after start date'
    }
    if (!reason.trim()) errs.reason = 'Reason is required'
    if (calculatedDays <= 0) errs.dates = 'Invalid date range (no working days)'
    if (balance && calculatedDays > balance.remaining) {
      errs.balance = `Insufficient balance: you have ${balance.remaining} day(s) remaining`
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = () => {
    if (!validate() || !leaveTypeId) return
    onSubmit({
      leaveTypeId,
      startDate,
      endDate,
      halfDay: isHalfDay,
      halfDayPeriod: isHalfDay ? halfDayPeriod : undefined,
      reason: reason.trim(),
      isEmergency,
    })
    // Reset form
    setLeaveTypeId('')
    setStartDate('')
    setEndDate('')
    setIsHalfDay(false)
    setReason('')
    setIsEmergency(false)
    setErrors({})
    onClose()
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <Modal open={open} onClose={onClose} title="New Leave Request" size="lg">
      <div className="space-y-4">
        {/* Leave Type */}
        <Select
          label="Leave Type"
          options={allLeaveTypes.map((lt) => ({
            value: lt.id,
            label: `${lt.name} (${lt.code})${lt.isPaid ? ' · Paid' : ' · Unpaid'}`,
          }))}
          placeholder="Select leave type..."
          value={leaveTypeId}
          onChange={(e) => setLeaveTypeId(e.target.value)}
        />
        {errors.leaveType && <p className="text-xs text-red-500 -mt-2">{errors.leaveType}</p>}

        {/* Balance Info */}
        {selectedType && balance && (
          <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg text-sm">
            <span className="text-blue-700 font-medium">
              {selectedType.name} Balance:
            </span>
            <Badge variant={(balance.currentBalance ?? balance.remaining ?? 0) > 3 ? 'success' : (balance.currentBalance ?? balance.remaining ?? 0) > 0 ? 'warning' : 'danger'} size="sm">
              {balance.currentBalance ?? balance.remaining ?? 0} / {balance.initialBalance ?? balance.total ?? 0} remaining
            </Badge>
          </div>
        )}
        {errors.balance && (
          <div className="p-3 bg-red-50 rounded-lg text-sm text-red-600">{errors.balance}</div>
        )}

        {/* Half Day Toggle */}
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={isHalfDay}
            onChange={(e) => setIsHalfDay(e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          Half Day Leave
          {isHalfDay && (
            <Select
              options={[
                { value: 'AM', label: 'Morning (AM)' },
                { value: 'PM', label: 'Afternoon (PM)' },
              ]}
              value={halfDayPeriod}
              onChange={(e) => setHalfDayPeriod(e.target.value as 'AM' | 'PM')}
              className="w-40"
            />
          )}
        </label>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Start Date"
            type="date"
            min={today}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <TextField
            label="End Date"
            type="date"
            min={startDate || today}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        {errors.startDate && <p className="text-xs text-red-500 -mt-2">{errors.startDate}</p>}
        {errors.endDate && <p className="text-xs text-red-500 -mt-2">{errors.endDate}</p>}

        {/* Calculated Days */}
        {calculatedDays > 0 && (
          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg text-sm">
            <span className="text-gray-600">Total working days:</span>
            <span className="font-semibold text-gray-800">
              {calculatedDays} day{calculatedDays !== 1 ? 's' : ''}
            </span>
            {(startDate || endDate) && (
              <span className="text-gray-400 text-xs">(excludes weekends)</span>
            )}
          </div>
        )}
        {errors.dates && <p className="text-xs text-red-500 -mt-2">{errors.dates}</p>}

        {/* Reason */}
        <TextField
          label="Reason"
          placeholder="Describe the reason for your leave..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        {errors.reason && <p className="text-xs text-red-500">{errors.reason}</p>}

        {/* Emergency */}
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={isEmergency}
            onChange={(e) => setIsEmergency(e.target.checked)}
            className="rounded border-gray-300 text-red-600 focus:ring-red-500"
          />
          <span className="text-red-600 font-medium">Mark as Emergency Leave</span>
        </label>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>Submit Request</Button>
        </div>
      </div>
    </Modal>
  )
}
