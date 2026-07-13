import { useState, useMemo } from 'react'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Modal from '../../components/Modal'
import Select from '../../components/Select'
import TextField from '../../components/TextField'
import { documents } from '../../data/documents'
import { employees } from '../../data/employees'
import { filterByScope, getScopeLabel } from '../../data/dataScope'

const catColors: Record<string, 'default' | 'info' | 'success' | 'warning'> = {
  'Contract': 'info',
  'ID': 'warning',
  'Certificate': 'success',
  'Tax': 'default',
  'Other': 'default',
}

const statusColors: Record<string, 'success' | 'danger' | 'warning'> = {
  'Active': 'success',
  'Expired': 'danger',
  'Archived': 'warning',
}

export default function DocumentsView() {
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [isUploadOpen, setIsUploadOpen] = useState(false)

  const scoped = useMemo(() => filterByScope(documents, (d) => d.employeeId), [])
  const filtered = useMemo(() => {
    return scoped.filter((d) => {
      const emp = employees.find((e) => e.id === d.employeeId)
      const empName = emp ? `${emp.firstName} ${emp.lastName}` : ''
      if (search && !d.name.toLowerCase().includes(search.toLowerCase()) && !empName.toLowerCase().includes(search.toLowerCase())) return false
      if (catFilter && d.category !== catFilter) return false
      return true
    })
  }, [scoped, search, catFilter])

  const formatSize = (bytes: number) => bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        subtitle={`${filtered.length} documents · ${getScopeLabel()}`}
        actions={<Button size="sm" onClick={() => setIsUploadOpen(true)}>+ Upload</Button>}
      />

      {/* Filters */}
      <Card padding="sm">
        <div className="flex gap-3 items-center">
          <TextField placeholder="Search documents..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-64" />
          <Select
            options={[
              { value: 'Contract', label: 'Contracts' },
              { value: 'ID', label: 'IDs' },
              { value: 'Certificate', label: 'Certificates' },
              { value: 'Tax', label: 'Tax Forms' },
              { value: 'Other', label: 'Other' },
            ]}
            placeholder="All Categories"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
          />
          <span className="text-sm text-gray-500 ml-auto">{filtered.length} documents</span>
        </div>
      </Card>

      {/* Document List */}
      <Card padding="none">
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Document</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Size</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Uploaded</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.map((doc) => {
                const emp = employees.find((e) => e.id === doc.employeeId)
                return (
                  <tr key={doc.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-medium text-gray-800">{doc.name}</p>
                      <p className="text-xs text-gray-400">{doc.fileName}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {emp ? `${emp.firstName} ${emp.lastName}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={catColors[doc.category] ?? 'default'} size="sm">{doc.category}</Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatSize(doc.fileSize)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{doc.uploadedDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={statusColors[doc.status] ?? 'default'} size="sm">{doc.status}</Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      <Button variant="secondary" size="sm">Download</Button>
                      <Button variant="danger" size="sm">Archive</Button>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-500">No documents found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Upload Modal */}
      <Modal open={isUploadOpen} onClose={() => setIsUploadOpen(false)} title="Upload Document">
        <div className="space-y-4">
          <TextField label="Document Name" placeholder="e.g., Employment Contract" />
          <Select label="Employee" options={employees.slice(0, 15).map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }))} placeholder="Select employee" />
          <Select label="Category" options={[
            { value: 'Contract', label: 'Contract' }, { value: 'ID', label: 'ID' },
            { value: 'Certificate', label: 'Certificate' }, { value: 'Tax', label: 'Tax Form' },
            { value: 'Other', label: 'Other' },
          ]} placeholder="Select category" />
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <p className="text-gray-500 text-sm">Drag & drop a file here, or click to browse</p>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setIsUploadOpen(false)}>Cancel</Button>
            <Button onClick={() => setIsUploadOpen(false)}>Upload</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
