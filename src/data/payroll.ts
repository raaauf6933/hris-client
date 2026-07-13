// ── Philippine Payroll Engine (2026 rates) ──

function computeSSS(monthlySalary: number) {
  let msc = 0
  if (monthlySalary < 4250) msc = 4000
  else if (monthlySalary < 4750) msc = 4500
  else if (monthlySalary < 5250) msc = 5000
  else if (monthlySalary < 5750) msc = 5500
  else if (monthlySalary < 6250) msc = 6000
  else if (monthlySalary < 6750) msc = 6500
  else if (monthlySalary < 7250) msc = 7000
  else if (monthlySalary < 7750) msc = 7500
  else if (monthlySalary < 8250) msc = 8000
  else if (monthlySalary < 8750) msc = 8500
  else if (monthlySalary < 9250) msc = 9000
  else if (monthlySalary < 9750) msc = 9500
  else if (monthlySalary < 10250) msc = 10000
  else if (monthlySalary < 10750) msc = 10500
  else if (monthlySalary < 11250) msc = 11000
  else if (monthlySalary < 11750) msc = 11500
  else if (monthlySalary < 12250) msc = 12000
  else if (monthlySalary < 12750) msc = 12500
  else if (monthlySalary < 13250) msc = 13000
  else if (monthlySalary < 13750) msc = 13500
  else if (monthlySalary < 14250) msc = 14000
  else if (monthlySalary < 14750) msc = 14500
  else if (monthlySalary < 15250) msc = 15000
  else if (monthlySalary < 15750) msc = 15500
  else if (monthlySalary < 16250) msc = 16000
  else if (monthlySalary < 16750) msc = 16500
  else if (monthlySalary < 17250) msc = 17000
  else if (monthlySalary < 17750) msc = 17500
  else if (monthlySalary < 18250) msc = 18000
  else if (monthlySalary < 18750) msc = 18500
  else if (monthlySalary < 19250) msc = 19000
  else if (monthlySalary < 19750) msc = 19500
  else if (monthlySalary < 20250) msc = 20000
  else if (monthlySalary < 20750) msc = 20500
  else if (monthlySalary < 21250) msc = 21000
  else if (monthlySalary < 21750) msc = 21500
  else if (monthlySalary < 22250) msc = 22000
  else if (monthlySalary < 22750) msc = 22500
  else if (monthlySalary < 23250) msc = 23000
  else if (monthlySalary < 23750) msc = 23500
  else if (monthlySalary < 24250) msc = 24000
  else if (monthlySalary < 24750) msc = 24500
  else if (monthlySalary < 25250) msc = 25000
  else if (monthlySalary < 25750) msc = 25500
  else if (monthlySalary < 26250) msc = 26000
  else if (monthlySalary < 26750) msc = 26500
  else if (monthlySalary < 27250) msc = 27000
  else if (monthlySalary < 27750) msc = 27500
  else if (monthlySalary < 28250) msc = 28000
  else if (monthlySalary < 28750) msc = 28500
  else if (monthlySalary < 29250) msc = 29000
  else if (monthlySalary < 29750) msc = 29500
  else msc = 30000
  return { msc, ee: Math.round(msc * 0.045), er: Math.round(msc * 0.095) }
}

function computePhilHealth(monthlySalary: number) {
  const base = Math.max(10000, Math.min(100000, monthlySalary))
  const share = Math.round(base * 0.025 / 2)
  return { ee: share, er: share }
}

function computePagIBIG(monthlySalary: number) {
  if (monthlySalary <= 1500) return { ee: 0, er: 0 }
  return { ee: 200, er: 200 }
}

function computeTax(semiMonthlyGross: number): number {
  if (semiMonthlyGross <= 10417) return 0
  if (semiMonthlyGross <= 16667) return Math.round((semiMonthlyGross - 10417) * 0.15)
  if (semiMonthlyGross <= 33333) return Math.round(937.50 + (semiMonthlyGross - 16667) * 0.20)
  if (semiMonthlyGross <= 83333) return Math.round(4270.70 + (semiMonthlyGross - 33333) * 0.25)
  if (semiMonthlyGross <= 333333) return Math.round(16770.70 + (semiMonthlyGross - 83333) * 0.30)
  return Math.round(91770.70 + (semiMonthlyGross - 333333) * 0.35)
}

// ── Types ──
export interface PhPayrollRecord {
  id: number; employeeId: number; period: string
  basicSalary: number; overtimePay: number; holidayPay: number
  nightDifferential: number; allowances: number; grossPay: number
  sss: number; philHealth: number; pagIbig: number
  withholdingTax: number; totalDeductions: number; netPay: number
  employerSSS: number; employerPhilHealth: number; employerPagIbig: number
  status: 'Draft' | 'Processed' | 'Paid'; paymentDate: string | null
}

export interface PhPayrollSummary {
  period: string; employeeCount: number
  totalGross: number; totalSSS: number; totalPhilHealth: number
  totalPagIbig: number; totalTax: number; totalDeductions: number
  totalNet: number; totalEmployerCost: number
}

// ── Pay Run Workflow ──
export type PayRunStage =
  | 'draft'             // Period open, collecting attendance
  | 'cutoff'            // Period locked, data frozen
  | 'processing'        // Batch running
  | 'pending_approval'  // Submitted to Finance Manager
  | 'approved'          // Ready for bank upload
  | 'bank_uploaded'     // File sent to bank
  | 'paid'              // Employees credited, payslips sent
  | 'remitted'          // Gov't contributions paid

export interface PayRun {
  period: string
  periodLabel: string
  stage: PayRunStage
  cutOffDate: string
  payDate: string
  processedBy: string | null
  processedAt: string | null
  approvedBy: string | null
  approvedAt: string | null
  bankRef: string | null
  remitRef: string | null
}

export const stageOrder: PayRunStage[] = [
  'draft', 'cutoff', 'processing', 'pending_approval', 'approved', 'bank_uploaded', 'paid', 'remitted',
]

export const stageLabel: Record<PayRunStage, string> = {
  draft:            'Open Period',
  cutoff:           'Cut-off',
  processing:       'Processing',
  pending_approval: 'Pending Approval',
  approved:         'Approved',
  bank_uploaded:    'Bank Uploaded',
  paid:             'Paid',
  remitted:         'Remitted',
}

export const payRuns: PayRun[] = [
  {
    period: '2026-06-01', periodLabel: 'June 1–15, 2026',
    stage: 'remitted', cutOffDate: '2026-06-13', payDate: '2026-06-15',
    processedBy: 'Maria Santos', processedAt: '2026-06-14T09:30:00',
    approvedBy: 'Juan Dela Cruz', approvedAt: '2026-06-14T11:00:00',
    bankRef: 'BPI-20260614-001', remitRef: 'BIR-20260710-045',
  },
  {
    period: '2026-06-15', periodLabel: 'June 16–30, 2026',
    stage: 'remitted', cutOffDate: '2026-06-28', payDate: '2026-06-30',
    processedBy: 'Maria Santos', processedAt: '2026-06-29T09:00:00',
    approvedBy: 'Juan Dela Cruz', approvedAt: '2026-06-29T10:30:00',
    bankRef: 'BPI-20260629-002', remitRef: 'BIR-20260710-046',
  },
  {
    period: '2026-07-01', periodLabel: 'July 1–15, 2026',
    stage: 'cutoff', cutOffDate: '2026-07-12', payDate: '2026-07-15',
    processedBy: null, processedAt: null,
    approvedBy: null, approvedAt: null,
    bankRef: null, remitRef: null,
  },
]

export function getPayRun(period: string): PayRun | undefined {
  return payRuns.find((pr) => pr.period === period)
}

export function advancePayRun(period: string): PayRun | undefined {
  const run = payRuns.find((pr) => pr.period === period)
  if (!run) return undefined
  const idx = stageOrder.indexOf(run.stage)
  if (idx < stageOrder.length - 1) {
    run.stage = stageOrder[idx + 1]
    if (run.stage === 'processing') {
      run.processedBy = 'Maria Santos'
      run.processedAt = '2026-07-14T08:01:00'
    }
    if (run.stage === 'approved') {
      run.approvedBy = 'Juan Dela Cruz'
      run.approvedAt = '2026-07-14T11:00:00'
    }
    if (run.stage === 'bank_uploaded') {
      run.bankRef = 'BPI-20260714-003'
    }
    if (run.stage === 'remitted') {
      run.remitRef = 'BIR-20260810-012'
    }
    // Update all payroll records for this period to match
    const records = payrollRecords.filter((r) => r.period === period)
    if (run.stage === 'paid' || run.stage === 'remitted') {
      records.forEach((r) => { r.status = 'Paid'; r.paymentDate = run.payDate })
    }
  }
  return run
}

// ── Dummy Data Generator ──
import { employees } from './employees'

export const payrollRecords: PhPayrollRecord[] = []
const periods = ['2026-06-01', '2026-06-15', '2026-07-01']
let nextId = 1

for (const period of periods) {
  for (const emp of employees.slice(0, 15)) {
    const monthly = emp.salary
    const semiMonthly = Math.round(monthly / 2)
    const hourly = Math.round(monthly / 22 / 8)
    const otHrs = Math.random() < 0.3 ? Math.floor(Math.random() * 8) + 2 : 0
    const holiday = Math.random() < 0.1 ? 1 : 0
    const nightHrs = Math.random() < 0.15 ? Math.floor(Math.random() * 6) + 2 : 0
    const allowance = Math.floor(Math.random() * 2000) + 500

    const otPay = Math.round(otHrs * hourly * 1.25)
    const holidayPay = Math.round(holiday * hourly * 8 * 2)
    const nightDiff = Math.round(nightHrs * hourly * 0.10)
    const gross = semiMonthly + otPay + holidayPay + nightDiff + allowance

    const sss = computeSSS(monthly)
    const ph = computePhilHealth(monthly)
    const pi = computePagIBIG(monthly)
    const tax = computeTax(gross)

    const eeSSS = Math.round(sss.ee / 2)
    const eePH = Math.round(ph.ee / 2)
    const eePI = pi.ee / 2
    const totalDed = eeSSS + eePH + eePI + tax

    payrollRecords.push({
      id: nextId++, employeeId: emp.id, period,
      basicSalary: semiMonthly, overtimePay: otPay, holidayPay,
      nightDifferential: nightDiff, allowances: allowance, grossPay: gross,
      sss: eeSSS, philHealth: eePH, pagIbig: eePI,
      withholdingTax: tax, totalDeductions: totalDed, netPay: gross - totalDed,
      employerSSS: Math.round(sss.er / 2),
      employerPhilHealth: Math.round(ph.er / 2),
      employerPagIbig: pi.er / 2,
      status: period.startsWith('2026-06') ? 'Paid' : 'Draft',
      paymentDate: period.startsWith('2026-06') ? period : null,
    })
  }
}

export function getPayrollByEmployee(id: number) { return payrollRecords.filter(p => p.employeeId === id) }
export function getPayrollByPeriod(p: string) { return payrollRecords.filter(r => r.period === p) }
export function getPayrollSummary(period: string): PhPayrollSummary {
  const recs = getPayrollByPeriod(period)
  return {
    period, employeeCount: recs.length,
    totalGross: recs.reduce((a,r) => a + r.grossPay, 0),
    totalSSS: recs.reduce((a,r) => a + r.sss, 0),
    totalPhilHealth: recs.reduce((a,r) => a + r.philHealth, 0),
    totalPagIbig: recs.reduce((a,r) => a + r.pagIbig, 0),
    totalTax: recs.reduce((a,r) => a + r.withholdingTax, 0),
    totalDeductions: recs.reduce((a,r) => a + r.totalDeductions, 0),
    totalNet: recs.reduce((a,r) => a + r.netPay, 0),
    totalEmployerCost: recs.reduce((a,r) => a + r.grossPay + r.employerSSS + r.employerPhilHealth + r.employerPagIbig, 0),
  }
}
export function formatPhp(n: number) { return `₱${n.toLocaleString('en-PH')}` }
