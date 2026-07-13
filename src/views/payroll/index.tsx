import { useState, useMemo, useCallback } from 'react'
import { CheckCircle2, Circle, ChevronRight, Lock, Play, Upload, Eye, Send, Building2, FileDown } from 'lucide-react'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Select from '../../components/Select'
import TextField from '../../components/TextField'
import Modal from '../../components/Modal'
import {
  getPayRun, advancePayRun, stageOrder, stageLabel, payRuns,
  getPayrollByPeriod, getPayrollSummary, formatPhp,
} from '../../data/payroll'
import type { PhPayrollRecord, PayRunStage, PayRun } from '../../data/payroll'
import { employees } from '../../data/employees'
import { filterByScope, getScopeLabel } from '../../data/dataScope'
import RequireRole from '../../components/RequireRole'

const stageIcons: Record<PayRunStage, typeof CheckCircle2> = {
  draft: Circle, cutoff: Lock, processing: Play, pending_approval: Send,
  approved: CheckCircle2, bank_uploaded: Upload, paid: CheckCircle2, remitted: Building2,
}

export default function PayrollView() {
  const [period, setPeriod] = useState('2026-07-01')
  const [search, setSearch] = useState('')
  const [payslip, setPayslip] = useState<PhPayrollRecord | null>(null)
  const [showBankFile, setShowBankFile] = useState(false)

  const [payRun, setPayRun] = useState<PayRun | undefined>(() => getPayRun('2026-07-01'))

  const periodRecords = useMemo(() => {
    let records = filterByScope(getPayrollByPeriod(period), (r) => r.employeeId)
    if (search) {
      const q = search.toLowerCase()
      records = records.filter((r) => {
        const emp = employees.find((e) => e.id === r.employeeId)
        return emp ? `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q) : false
      })
    }
    return records
  }, [period, search])

  const summary = useMemo(() => getPayrollSummary(period), [period])

  const handlePeriodChange = (p: string) => {
    setPeriod(p)
    setPayRun(getPayRun(p))
  }

  const handleAdvance = useCallback(() => {
    const updated = advancePayRun(period)
    if (updated) setPayRun({ ...updated })
  }, [period])

  const getName = (empId: number) => {
    const emp = employees.find((e) => e.id === empId)
    return emp ? `${emp.firstName} ${emp.lastName}` : `EMP-${empId}`
  }

  const bankFileRows = useMemo(() => {
    return periodRecords.map((r) => {
      const emp = employees.find((e) => e.id === r.employeeId)
      return {
        accountNumber: emp?.bankAccount ?? '000000000',
        accountName: emp ? `${emp.lastName}, ${emp.firstName}` : 'N/A',
        netPay: r.netPay,
        bankName: emp?.bankName ?? 'BPI',
        employeeId: emp?.employeeId ?? `EMP-${String(r.employeeId).padStart(4,'0')}`,
        email: emp?.email ?? '',
      }
    })
  }, [periodRecords])

  const handleDownloadBankFile = useCallback(() => {
    const header = 'Account Number,Account Name,Amount,Bank,Employee ID,Email'
    const rows = bankFileRows.map((r) =>
      `"${r.accountNumber}","${r.accountName}",${r.netPay},"${r.bankName}","${r.employeeId}","${r.email}"`
    )
    const csv = [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `PAYROLL_${period.replace(/-/g,'')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [bankFileRows, period])

  const periodLabel = (p: string) =>
    p === '2026-06-01' ? 'June 1–15, 2026' : p === '2026-06-15' ? 'June 16–30, 2026' : 'July 1–15, 2026'

  const currentStageIdx = payRun ? stageOrder.indexOf(payRun.stage) : -1

  const nextAction: { label: string; stage: PayRunStage; icon: typeof Play } | null = payRun && currentStageIdx < stageOrder.length - 1
    ? {
        label: {
          draft: 'Lock & Cut-off', cutoff: 'Process Payroll',
          processing: 'Submit for Approval', pending_approval: 'Approve Payroll',
          approved: 'Upload to Bank', bank_uploaded: 'Mark as Paid',
          paid: 'Record Remittance', remitted: '',
        }[payRun.stage],
        stage: stageOrder[currentStageIdx + 1],
        icon: payRun.stage === 'draft' ? Lock : payRun.stage === 'approved' ? Upload : payRun.stage === 'pending_approval' ? CheckCircle2 : ChevronRight,
      }
    : null

  return (
    <div className="space-y-5">
      <PageHeader
        title="Payroll"
        subtitle={payRun ? `${payRun.periodLabel} · Paydate ${payRun.payDate} · ${getScopeLabel()}` : ''}
        actions={
          <RequireRole roles={['admin', 'hr']}>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm"><Eye size={14} className="mr-1" />BIR 2316</Button>
              <Button variant="secondary" size="sm" onClick={() => setShowBankFile(true)}><Building2 size={14} className="mr-1" />Bank File</Button>
              {nextAction && (
                <Button size="sm" onClick={handleAdvance}>
                  <nextAction.icon size={14} className="mr-1" />{nextAction.label}
                </Button>
              )}
            </div>
          </RequireRole>
        }
      />

      {/* ── Workflow Stepper (Admin/HR only) ── */}
      <RequireRole roles={['admin', 'hr']}>
        {payRun && (
        <Card padding="md">
        <div className="flex items-center justify-between">
          {stageOrder.map((s, i) => {
            const Icon = stageIcons[s]
            const done = i < currentStageIdx
            const active = i === currentStageIdx
            const label = stageLabel[s]
            return (
              <div key={s} className="flex items-center flex-1 last:flex-none">
                <div className={`flex flex-col items-center gap-1 ${done || active ? '' : 'opacity-40'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    done ? 'bg-[#52c41a] text-white' : active ? 'bg-[#1677ff] text-white' : 'bg-[#f0f0f0] text-[#bfbfbf]'
                  }`}>
                    <Icon size={14} />
                  </div>
                  <span className={`text-[10px] font-medium leading-tight text-center ${
                    active ? 'text-[#1677ff]' : done ? 'text-[#52c41a]' : 'text-[#bfbfbf]'
                  }`}>{label}</span>
                </div>
                {i < stageOrder.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 mt-[-14px] ${done ? 'bg-[#52c41a]' : 'bg-[#f0f0f0]'}`} />
                )}
              </div>
            )
          })}
        </div>

        {/* Stage details */}
        {payRun && (
          <div className="mt-4 pt-3 border-t border-[#f0f0f0] flex flex-wrap gap-x-8 gap-y-1 text-[12px] text-[#8c8c8c]">
            <span>Cut-off: <b className="text-[#262626]">{payRun.cutOffDate}</b></span>
            <span>Paydate: <b className="text-[#262626]">{payRun.payDate}</b></span>
            {payRun.processedBy && <span>Processed by: <b className="text-[#262626]">{payRun.processedBy}</b> on {payRun.processedAt?.slice(0,10)}</span>}
            {payRun.approvedBy && <span>Approved by: <b className="text-[#262626]">{payRun.approvedBy}</b></span>}
            {payRun.bankRef && <span>Bank Ref: <b className="text-[#262626]">{payRun.bankRef}</b></span>}
            {payRun.remitRef && <span>Remit Ref: <b className="text-[#262626]">{payRun.remitRef}</b></span>}
          </div>
        )}
      </Card>
      )}
      </RequireRole>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Gross Pay', val: formatPhp(summary.totalGross), color: '#1677ff' },
          { label: "Gov't Deductions", val: formatPhp(summary.totalSSS + summary.totalPhilHealth + summary.totalPagIbig), color: '#fa8c16' },
          { label: 'Withholding Tax', val: formatPhp(summary.totalTax), color: '#ff4d4f' },
          { label: 'Net Pay', val: formatPhp(summary.totalNet), color: '#52c41a' },
        ].map((s) => (
          <Card key={s.label} padding="sm">
            <p className="text-[12px] text-[#8c8c8c] mb-0.5">{s.label}</p>
            <p className="text-lg font-semibold text-[#262626]">{s.val}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="flex gap-3 items-center">
          <Select
            options={payRuns.map((pr) => ({
              value: pr.period,
              label: `${pr.periodLabel}${pr.period === '2026-07-01' ? ' (Current)' : ''}`,
            }))}
            value={period}
            onChange={(e) => handlePeriodChange(e.target.value)}
          />
          <TextField placeholder="Search employee..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-48" />
          <span className="text-[13px] text-[#8c8c8c] ml-auto">{periodRecords.length} employees</span>
        </div>
      </Card>

      {/* Payroll Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-[#f0f0f0]">
                {['Employee','Gross','SSS','PhilHealth','Pag-IBIG','Tax','Net Pay','Status',''].map((h, i) => (
                  <th key={h} className={`px-3 py-2.5 text-[11px] font-semibold text-[#8c8c8c] uppercase bg-[#fafafa] ${i === 0 ? 'text-left' : i >= 7 ? 'text-center' : 'text-right'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periodRecords.map((r, idx) => (
                <tr key={r.id} className={`border-b border-[#f0f0f0] hover:bg-[#fafafa] ${idx === periodRecords.length - 1 ? 'border-b-0' : ''}`}>
                  <td className="px-3 py-2.5 text-[13px] font-medium text-[#262626]">{getName(r.employeeId)}</td>
                  <td className="px-3 py-2.5 text-[13px] text-right text-[#262626]">{formatPhp(r.grossPay)}</td>
                  <td className="px-3 py-2.5 text-[13px] text-right text-[#8c8c8c]">{formatPhp(r.sss)}</td>
                  <td className="px-3 py-2.5 text-[13px] text-right text-[#8c8c8c]">{formatPhp(r.philHealth)}</td>
                  <td className="px-3 py-2.5 text-[13px] text-right text-[#8c8c8c]">{formatPhp(r.pagIbig)}</td>
                  <td className="px-3 py-2.5 text-[13px] text-right text-[#ff4d4f]">{r.withholdingTax > 0 ? formatPhp(r.withholdingTax) : '—'}</td>
                  <td className="px-3 py-2.5 text-[13px] text-right font-semibold text-[#262626]">{formatPhp(r.netPay)}</td>
                  <td className="px-3 py-2.5 text-center"><Badge variant={r.status === 'Paid' ? 'success' : 'warning'} size="sm">{r.status}</Badge></td>
                  <td className="px-3 py-2.5"><Button variant="secondary" size="sm" onClick={() => setPayslip(r)}>Payslip</Button></td>
                </tr>
              ))}
              {periodRecords.length === 0 && (
                <tr><td colSpan={9} className="px-3 py-8 text-center text-[13px] text-[#8c8c8c]">No records for this period</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Employer Cost */}
      <Card padding="sm">
        <div className="flex justify-between text-[13px]">
          <span className="text-[#8c8c8c]">Total Employer Cost (incl. contributions):</span>
          <span className="font-semibold text-[#262626]">{formatPhp(summary.totalEmployerCost)}</span>
        </div>
      </Card>

      {/* Bank File Modal (Admin/HR only) */}
      <RequireRole roles={['admin', 'hr']}>
        <Modal open={showBankFile} onClose={() => setShowBankFile(false)} title="Bank Payroll File" size="xl">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[13px] text-[#8c8c8c]">
                Period: <span className="font-medium text-[#262626]">{periodLabel(period)}</span> &middot;
                Paydate: <span className="font-medium text-[#262626]">{payRun?.payDate}</span> &middot;
                Bank: <span className="font-medium text-[#262626]">BPI</span>
              </p>
              <p className="text-[12px] text-[#8c8c8c] mt-0.5">
                {bankFileRows.length} employees &middot; Total: <span className="font-semibold text-[#262626]">{formatPhp(bankFileRows.reduce((a, r) => a + r.netPay, 0))}</span>
              </p>
            </div>
            <Button size="sm" onClick={handleDownloadBankFile}>
              <FileDown size={14} className="mr-1" />Download CSV
            </Button>
          </div>

          <div className="overflow-x-auto border border-[#f0f0f0] rounded-md">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-[#f0f0f0] bg-[#fafafa]">
                  {['#','Account Number','Account Name','Amount','Bank','Employee ID','Email'].map((h, i) => (
                    <th key={h} className={`px-3 py-2 text-[11px] font-semibold text-[#8c8c8c] uppercase ${i === 0 ? 'text-center w-8' : i === 3 ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bankFileRows.map((r, idx) => (
                  <tr key={r.accountNumber + idx} className="border-b border-[#f0f0f0] hover:bg-[#fafafa] last:border-b-0">
                    <td className="px-3 py-2 text-[12px] text-[#8c8c8c] text-center">{idx + 1}</td>
                    <td className="px-3 py-2 text-[13px] text-[#262626] font-mono">{r.accountNumber}</td>
                    <td className="px-3 py-2 text-[13px] text-[#262626]">{r.accountName}</td>
                    <td className="px-3 py-2 text-[13px] text-right font-semibold text-[#262626] tabular-nums">{formatPhp(r.netPay)}</td>
                    <td className="px-3 py-2 text-[13px] text-[#595959]">{r.bankName}</td>
                    <td className="px-3 py-2 text-[13px] text-[#595959] font-mono">{r.employeeId}</td>
                    <td className="px-3 py-2 text-[12px] text-[#8c8c8c]">{r.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-[#fafafa] rounded-md p-3 text-[12px] text-[#8c8c8c] space-y-1">
            <p><b className="text-[#595959]">Format:</b> Standard BPI/BDO payroll upload CSV</p>
            <p><b className="text-[#595959]">Columns:</b> Account Number, Account Name (LAST, FIRST), Amount (PHP, no decimals), Bank Name, Employee ID, Email</p>
            <p><b className="text-[#595959]">Instructions:</b> Download the CSV, log in to your bank's corporate portal, and upload via the Payroll/Payables module.</p>
          </div>
        </div>
      </Modal>
      </RequireRole>
      {/* Payslip Modal */}
      <Modal open={!!payslip} onClose={() => setPayslip(null)} title="Payslip" size="md">
        {payslip && <PayslipDetail record={payslip} getName={getName} periodLabel={periodLabel} />}
      </Modal>
    </div>
  )
}

function PayslipDetail({ record: r, getName, periodLabel }: { record: PhPayrollRecord; getName: (id: number) => string; periodLabel: (p: string) => string }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between text-[13px]">
        <div>
          <p className="font-semibold text-[#262626]">{getName(r.employeeId)}</p>
          <p className="text-[#8c8c8c]">Period: {periodLabel(r.period)}</p>
        </div>
        <Badge variant={r.status === 'Paid' ? 'success' : 'warning'}>{r.status}</Badge>
      </div>
      <div className="border-t border-[#f0f0f0]" />
      <Section title="Earnings" items={[
        ['Basic Salary', r.basicSalary], ['Overtime Pay', r.overtimePay],
        ['Holiday Pay', r.holidayPay], ['Night Differential', r.nightDifferential],
        ['Allowances', r.allowances],
      ]} total={r.grossPay} totalLabel="Gross Pay" />
      <Section title="Deductions" items={[
        ['SSS Contribution', r.sss], ['PhilHealth Contribution', r.philHealth],
        ['Pag-IBIG Contribution', r.pagIbig], ['Withholding Tax', r.withholdingTax],
      ]} total={r.totalDeductions} totalLabel="Total Deductions" />
      <div className="flex justify-between p-3 bg-[#f6ffed] rounded-md border border-[#b7eb8f]">
        <span className="font-semibold text-[#389e0d]">NET PAY</span>
        <span className="font-bold text-[#389e0d] text-lg">{formatPhp(r.netPay)}</span>
      </div>
      <div className="text-[12px] text-[#8c8c8c]">
        Employer: SSS {formatPhp(r.employerSSS)} · PhilHealth {formatPhp(r.employerPhilHealth)} · Pag-IBIG {formatPhp(r.employerPagIbig)}
      </div>
    </div>
  )
}

function Section({ title, items, total, totalLabel }: { title: string; items: [string, number][]; total: number; totalLabel: string }) {
  return (
    <div>
      <p className="text-[12px] font-semibold text-[#8c8c8c] uppercase mb-2">{title}</p>
      <div className="space-y-1.5">
        {items.map(([label, val]) => (
          <div key={label} className="flex justify-between text-[13px]">
            <span className="text-[#595959]">{label}</span>
            <span className="text-[#262626] tabular-nums">{val > 0 ? formatPhp(val) : '—'}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[13px] font-semibold pt-2 mt-2 border-t border-[#f0f0f0]">
        <span className="text-[#262626]">{totalLabel}</span>
        <span className="text-[#262626]">{formatPhp(total)}</span>
      </div>
    </div>
  )
}
