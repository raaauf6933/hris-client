import Card from '../../components/Card'

/**
 * LeaveSettings — HR-only configuration panel.
 * Placeholder for Phase 3 backend implementation.
 *
 * Will include:
 * - Leave type CRUD (enable/disable, adjust default days, carryover rules)
 * - Approval chain configuration (levels, auto-escalation timing)
 * - Accrual rules (annual reset date, pro-rata, probation policy)
 * - Holiday management (add/edit PH holidays)
 * - Leave encashment rules (SIL conversion)
 */
export default function LeaveSettings() {
  return (
    <div className="space-y-4">
      <Card padding="md">
        <div className="text-center py-12 text-gray-400">
          <p className="text-4xl mb-3">⚙️</p>
          <p className="text-lg font-medium text-gray-500 mb-1">Leave Settings</p>
          <p className="text-sm max-w-md mx-auto">
            Configure leave types, approval chains, accrual rules, holidays, and
            encashment policies. This panel will be available in Phase 3 when the
            backend leave module is implemented.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 max-w-lg mx-auto text-left">
            {[
              { icon: '📋', label: 'Leave Types', desc: 'Create, edit, enable/disable leave categories' },
              { icon: '✅', label: 'Approval Chains', desc: 'Configure levels, escalation, delegation' },
              { icon: '📅', label: 'Holidays', desc: 'Manage PH regular & special holidays' },
              { icon: '🔄', label: 'Accrual Rules', desc: 'Reset date, carryover, pro-rata settings' },
              { icon: '💰', label: 'Encashment', desc: 'SIL conversion & payout rules' },
              { icon: '📊', label: 'Reports', desc: 'Leave utilization & liability exports' },
            ].map((item) => (
              <div key={item.label} className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-700">
                  {item.icon} {item.label}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}
