import type { Attendance } from './types'

function generateDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export const attendanceRecords: Attendance[] = []

// Generate July 2026 attendance for 50 employees (weekdays only)
const month = 7
const year = 2026
let id = 1

for (let empId = 1; empId <= 50; empId++) {
  for (let day = 1; day <= 8; day++) {
    const date = new Date(year, month - 1, day)
    const dayOfWeek = date.getDay()

    if (dayOfWeek === 0 || dayOfWeek === 6) continue // skip weekends

    const dateStr = generateDateStr(year, month, day)

    // July 4th - holiday
    if (day === 4) {
      attendanceRecords.push({
        id: id++, employeeId: empId, date: dateStr,
        timeIn: null, timeOut: null,
        status: 'Holiday', hoursWorked: 0, overtime: 0,
        remarks: 'Independence Day',
      })
      continue
    }

    const rand = Math.random()
    if (rand < 0.85) {
      // Present
      const hourIn = 7 + Math.floor(Math.random() * 2.5)
      const minIn = Math.floor(Math.random() * 30)
      const hourOut = 16 + Math.floor(Math.random() * 2)
      const minOut = Math.floor(Math.random() * 60)
      const timeIn = `${String(hourIn).padStart(2,'0')}:${String(minIn).padStart(2,'0')}`
      const timeOut = `${String(hourOut).padStart(2,'0')}:${String(minOut).padStart(2,'0')}`
      const hours = Math.round(((hourOut + minOut / 60) - (hourIn + minIn / 60)) * 10) / 10
      const overtime = hours > 8 ? Math.round((hours - 8) * 10) / 10 : 0

      attendanceRecords.push({
        id: id++, employeeId: empId, date: dateStr,
        timeIn, timeOut,
        status: hourIn > 9 ? 'Late' : 'Present',
        hoursWorked: hours, overtime,
        remarks: hourIn > 9 ? `Late by ${hourIn - 9}h ${minIn}m` : '',
      })
    } else if (rand < 0.93) {
      // Absent
      attendanceRecords.push({
        id: id++, employeeId: empId, date: dateStr,
        timeIn: null, timeOut: null,
        status: 'Absent', hoursWorked: 0, overtime: 0,
        remarks: 'No show',
      })
    } else {
      // Half Day
      const hourIn = 8 + Math.floor(Math.random() * 2)
      const minIn = Math.floor(Math.random() * 30)
      const timeIn = `${String(hourIn).padStart(2,'0')}:${String(minIn).padStart(2,'0')}`
      attendanceRecords.push({
        id: id++, employeeId: empId, date: dateStr,
        timeIn, timeOut: '13:00',
        status: 'Half Day', hoursWorked: 4, overtime: 0,
        remarks: 'Half day - personal',
      })
    }
  }
}

export function getAttendanceByEmployee(employeeId: number): Attendance[] {
  return attendanceRecords.filter((a) => a.employeeId === employeeId)
}

export function getAttendanceByDate(date: string): Attendance[] {
  return attendanceRecords.filter((a) => a.date === date)
}

export function getAttendanceByDateRange(startDate: string, endDate: string): Attendance[] {
  return attendanceRecords.filter((a) => a.date >= startDate && a.date <= endDate)
}
