import { useState, useEffect, useCallback } from 'react'
import { ChevronRight, ChevronDown, Users, Building2, Briefcase, Loader2, AlertTriangle } from 'lucide-react'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import PageHeader from '../../components/PageHeader'
import { departmentsApi, type Department } from '../../api/departments'
import { positionsApi, type Position } from '../../api/positions'
import { api } from '../../api/client'

// ── Types ──

interface HierarchyNode {
  id: string
  employeeCode: string
  firstName: string
  lastName: string
  photoUrl?: string | null
  department: { id: string; name: string } | null
  position: { id: string; title: string; code: string } | null
  subordinates: HierarchyNode[]
}

// ── Helpers ──

function formatBudget(budget: string | undefined): string {
  if (!budget) return '—'
  const n = parseFloat(budget)
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${n.toFixed(0)}`
}

function formatSalary(value: string | undefined): string {
  if (!value) return '—'
  const n = parseFloat(value)
  return n.toLocaleString()
}

// ── Hierarchy Tree Node ──

function HierarchyTreeNode({ node, depth = 0 }: { node: HierarchyNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2) // auto-expand first 2 levels
  const hasChildren = node.subordinates.length > 0
  const initials = `${node.firstName[0]}${node.lastName[0]}`

  return (
    <div className="select-none">
      <div
        className={`flex items-center gap-3 p-2 rounded-lg transition-colors cursor-pointer hover:bg-gray-50 ${depth === 0 ? 'bg-blue-50/50' : ''}`}
        style={{ paddingLeft: `${depth * 24 + 8}px` }}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {/* Expand/collapse toggle */}
        <span className="w-5 h-5 flex items-center justify-center text-gray-400 shrink-0">
          {hasChildren ? (
            expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />
          ) : (
            <span className="w-4" />
          )}
        </span>

        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
          depth === 0
            ? 'bg-blue-500 text-white'
            : 'bg-gray-200 text-gray-600'
        }`}>
          {initials}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`font-medium text-sm truncate ${depth === 0 ? 'text-blue-800' : 'text-gray-800'}`}>
              {node.firstName} {node.lastName}
            </span>
            {node.position && (
              <Badge size="sm" variant="info">{node.position.title}</Badge>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            {node.department && (
              <span className="flex items-center gap-1">
                <Building2 size={10} /> {node.department.name}
              </span>
            )}
            {hasChildren && (
              <span className="flex items-center gap-1">
                <Users size={10} /> {node.subordinates.length} report{node.subordinates.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Employee code */}
        <span className="text-xs text-gray-400 hidden sm:inline">{node.employeeCode}</span>
      </div>

      {/* Children */}
      {expanded && hasChildren && (
        <div>
          {node.subordinates.map((child) => (
            <HierarchyTreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main View ──

export default function OrganizationView() {
  // State
  const [departments, setDepartments] = useState<Department[]>([])
  const [positions, setPositions] = useState<Position[]>([])
  const [hierarchy, setHierarchy] = useState<HierarchyNode[]>([])
  const [selectedDept, setSelectedDept] = useState<string | null>(null)

  const [loadingDepts, setLoadingDepts] = useState(true)
  const [loadingPositions, setLoadingPositions] = useState(false)
  const [loadingHierarchy, setLoadingHierarchy] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // ── Fetch departments ──
  useEffect(() => {
    let cancelled = false
    setLoadingDepts(true)
    departmentsApi.getAll()
      .then((data) => { if (!cancelled) { setDepartments(data); setError(null) } })
      .catch((err) => { if (!cancelled) setError(err.message) })
      .finally(() => { if (!cancelled) setLoadingDepts(false) })
    return () => { cancelled = true }
  }, [])

  // ── Fetch positions when department selected ──
  const fetchPositions = useCallback((deptId: string | null) => {
    let cancelled = false
    setLoadingPositions(true)
    positionsApi.getAll(deptId ?? undefined)
      .then((data) => { if (!cancelled) setPositions(data) })
      .catch((err) => { if (!cancelled) setError(err.message) })
      .finally(() => { if (!cancelled) setLoadingPositions(false) })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const cleanup = fetchPositions(selectedDept)
    return cleanup
  }, [selectedDept, fetchPositions])

  // ── Fetch hierarchy ──
  useEffect(() => {
    let cancelled = false
    setLoadingHierarchy(true)
    api.get<HierarchyNode[]>('/employees/hierarchy')
      .then((data) => { if (!cancelled) { setHierarchy(data); setError(null) } })
      .catch((err) => { if (!cancelled) setError(err.message) })
      .finally(() => { if (!cancelled) setLoadingHierarchy(false) })
    return () => { cancelled = true }
  }, [])

  // ── Derived ──
  const selectedDepartment = selectedDept
    ? departments.find((d) => d.id === selectedDept)
    : null

  // ── Error state ──
  if (error && !loadingDepts && departments.length === 0 && hierarchy.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Organization" />
        <Card>
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 gap-3">
            <AlertTriangle size={32} className="text-red-400" />
            <p className="font-medium">Failed to load organization data</p>
            <p className="text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-sm text-blue-600 hover:underline mt-2"
            >
              Retry
            </button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Organization" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Departments Panel ── */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Building2 size={18} />
            Departments
            {!loadingDepts && (
              <Badge size="sm" variant="info">{departments.length}</Badge>
            )}
          </h2>

          {loadingDepts ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={24} className="animate-spin text-gray-400" />
            </div>
          ) : departments.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No departments found</p>
          ) : (
            <div className="space-y-2">
              {departments.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setSelectedDept(selectedDept === d.id ? null : d.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selectedDept === d.id
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-800 text-sm truncate">{d.name}</p>
                      <p className="text-xs text-gray-500">
                        {d.code}
                        {d.description ? ` · ${d.description}` : ''}
                      </p>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <p className="text-sm font-semibold text-gray-700">{d._count.employees}</p>
                      <p className="text-xs text-gray-500">employees</p>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {d.budget && (
                      <Badge size="sm">Budget: {formatBudget(d.budget)}</Badge>
                    )}
                    {d.manager && (
                      <Badge size="sm" variant="info">
                        Mgr: {d.manager.firstName}
                      </Badge>
                    )}
                    {d.parentDepartment && (
                      <Badge size="sm" variant="info">
                        Under: {d.parentDepartment.name}
                      </Badge>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* ── Positions Panel ── */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Briefcase size={18} />
            {selectedDepartment
              ? `${selectedDepartment.name} — Positions`
              : 'All Positions'}
            {!loadingPositions && positions.length > 0 && (
              <Badge size="sm" variant="info">{positions.length}</Badge>
            )}
          </h2>

          {loadingPositions ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={24} className="animate-spin text-gray-400" />
            </div>
          ) : positions.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">
              {selectedDept ? 'No positions in this department' : 'Select a department to view its positions'}
            </p>
          ) : (
            <div className="space-y-2">
              {positions.map((pos) => (
                <div key={pos.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{pos.title}</p>
                    <p className="text-xs text-gray-500">
                      {pos.code}
                      {pos.salaryGrade && ` · Grade ${pos.salaryGrade.name}`}
                      {(pos.minSalary || pos.maxSalary) && (
                        ` · $${formatSalary(pos.minSalary)} - $${formatSalary(pos.maxSalary)}`
                      )}
                    </p>
                  </div>
                  <Badge variant="info" className="shrink-0 ml-2">
                    {pos._count.employeePositions} filled
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* ── Reporting Hierarchy ── */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Users size={18} />
          Reporting Hierarchy
          {!loadingHierarchy && hierarchy.length > 0 && (
            <Badge size="sm" variant="info">
              {hierarchy.reduce((sum, n) => sum + countNodes(n), 0)} employees
            </Badge>
          )}
        </h2>

        {loadingHierarchy ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-gray-400" />
          </div>
        ) : hierarchy.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No hierarchy data available</p>
        ) : (
          <div className="border border-gray-100 rounded-lg divide-y divide-gray-100">
            {hierarchy.map((node) => (
              <HierarchyTreeNode key={node.id} node={node} />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

/** Recursively count total nodes in a hierarchy tree */
function countNodes(node: HierarchyNode): number {
  return 1 + node.subordinates.reduce((sum, child) => sum + countNodes(child), 0)
}
