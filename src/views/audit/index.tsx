import { useState, useMemo } from 'react'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import PageHeader from '../../components/PageHeader'
import Select from '../../components/Select'
import TextField from '../../components/TextField'
import { auditLogs } from '../../data/audit'
import { users } from '../../data/users'

const actionColors: Record<string, 'success' | 'danger' | 'warning' | 'info' | 'default'> = {
  'CREATE': 'success',
  'UPDATE': 'info',
  'DELETE': 'danger',
  'LOGIN': 'info',
  'LOGIN_FAILED': 'danger',
  'APPROVE': 'success',
  'REJECT': 'danger',
  'CONFIG': 'warning',
  'BACKUP': 'info',
  'EXPORT': 'info',
  'UNLOCK': 'success',
}

export default function AuditView() {
  const [moduleFilter, setModuleFilter] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    return auditLogs.filter((log) => {
      if (moduleFilter && log.module !== moduleFilter) return false
      if (actionFilter && log.action !== actionFilter) return false
      if (search && !log.details.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [moduleFilter, actionFilter, search])

  const getUserName = (userId: number) => {
    const user = users.find((u) => u.id === userId)
    return user ? user.username : `User #${userId}`
  }

  const modules = [...new Set(auditLogs.map((l) => l.module))]
  const actions = [...new Set(auditLogs.map((l) => l.action))]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit & Security"
        subtitle={`${auditLogs.length} events logged`}
      />

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-wrap gap-3 items-center">
          <TextField
            placeholder="Search audit logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56"
          />
          <Select
            options={modules.map((m) => ({ value: m, label: m }))}
            placeholder="All Modules"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
          />
          <Select
            options={actions.map((a) => ({ value: a, label: a.replace('_', ' ') }))}
            placeholder="All Actions"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
          />
          <span className="text-sm text-gray-500 ml-auto">{filtered.length} results</span>
        </div>
      </Card>

      {/* Audit Log Table */}
      <Card padding="none">
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timestamp</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Module</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP Address</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-600 font-mono">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">
                    {getUserName(log.userId)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={actionColors[log.action] ?? 'default'} size="sm">
                      {log.action.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{log.module}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{log.details}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500 font-mono">{log.ipAddress}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">No audit logs match your filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
