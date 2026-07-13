import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import TextField from '../../components/TextField'
import Select from '../../components/Select'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import { type Employee } from '../../api/employees'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  fetchEmployee,
  fetchManagers,
  fetchDepartments,
  fetchEmpTypes,
  updateExistingEmployee,
} from '../../store/employeeSlice'

// ── Status Badge Colors ──

const statusVariant: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
  Active: 'success', OnLeave: 'warning', Suspended: 'warning',
  Terminated: 'danger', Resigned: 'danger', Retired: 'info',
}

// ── Helpers ──

function fmtDate(d?: string) { return d ? new Date(d).toLocaleDateString() : 'N/A' }
function blank(s?: string) { return s || 'N/A' }

// ── Inline Edit Section ──

interface EditableSectionProps {
  title: string
  editing: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: () => void
  saving: boolean
  children: React.ReactNode
}

function EditableSection({ title, editing, onEdit, onCancel, onSave, saving, children }: EditableSectionProps) {
  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        {editing ? (
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
            <Button size="sm" onClick={onSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </div>
        ) : (
          <Button variant="secondary" size="sm" onClick={onEdit}>Edit</Button>
        )}
      </div>
      {children}
    </Card>
  )
}

// ── View Row ──

function ViewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm text-gray-800 font-medium">{value}</span>
    </div>
  )
}

// ── List Card (read-only, no edit) ──

function ListCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card padding="md">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      {children}
    </Card>
  )
}

// ── Main Component ──

export default function EmployeeDetailView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const emp = useAppSelector((s) => s.employee.detail.data)
  const loading = useAppSelector((s) => s.employee.detail.loading)
  const error = useAppSelector((s) => s.employee.detail.error)
  const managers = useAppSelector((s) => s.employee.managers)
  const depts = useAppSelector((s) => s.employee.departments)
  const empTypes = useAppSelector((s) => s.employee.employmentTypes)
  const saving = useAppSelector((s) => s.employee.saving)

  // Editing state (UI-only)
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!id) return
    dispatch(fetchEmployee(id))
    dispatch(fetchManagers())
    dispatch(fetchDepartments())
    dispatch(fetchEmpTypes())
  }, [dispatch, id])

  function startEdit(section: string, fields: Record<string, string>) {
    setEditingSection(section)
    setEditForm(fields)
  }

  function cancelEdit() {
    setEditingSection(null)
    setEditForm({})
  }

  function updateField(field: string, value: string) {
    setEditForm((prev) => ({ ...prev, [field]: value }))
  }

  async function saveSection() {
    if (!emp) return
    const clean: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(editForm)) {
      clean[k] = v || undefined
    }
    await dispatch(updateExistingEmployee({ id: emp.id, data: clean as Partial<Employee> }))
    setEditingSection(null)
    setEditForm({})
  }

  if (loading) return <div className="flex justify-center py-16 text-gray-500">Loading...</div>
  if (error && !emp) return <div className="flex justify-center py-16 text-red-500">⚠ {error}</div>
  if (!emp) return <div className="flex justify-center py-16 text-gray-500">Employee not found</div>

  const primaryAddr = emp.addresses?.find((a) => a.isPrimary) ?? emp.addresses?.[0]
  const primaryContact = emp.emergencyContacts?.find((c) => c.isPrimary) ?? emp.emergencyContacts?.[0]

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4">
      {/* Error */}
      {error && (
        <Card padding="sm">
          <div className="text-red-600 text-sm flex items-center gap-2">
            <span>⚠ {error}</span>
            <Button variant="secondary" size="sm" onClick={() => setError('')}>Dismiss</Button>
          </div>
        </Card>
      )}

      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/employees')} className="text-gray-400 hover:text-gray-600">
          ← Back
        </button>
        <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-xl font-bold text-blue-600 shrink-0">
          {emp.firstName[0]}{emp.lastName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-semibold text-gray-800">
            {emp.firstName} {emp.middleName ? `${emp.middleName} ` : ''}{emp.lastName}
            {emp.nameExtension ? ` ${emp.nameExtension}` : ''}
          </h2>
          <p className="text-sm text-gray-500">
            {emp.employeeCode} &middot; {emp.positions?.[0]?.position?.title ?? 'No Position'} &middot; {emp.department?.name ?? 'No Department'}
          </p>
          <Badge variant={statusVariant[emp.employmentStatus] ?? 'default'} size="sm">{emp.employmentStatus}</Badge>
        </div>
      </div>

      {/* ── Card Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">


      {/* ── Personal Information ── */}
      <div className="md:col-span-2 xl:col-span-3">
      <EditableSection
        title="Personal Information"
        editing={editingSection === 'personal'}
        onEdit={() => startEdit('personal', {
          firstName: emp.firstName, middleName: emp.middleName || '', lastName: emp.lastName,
          nameExtension: emp.nameExtension || '', birthDate: emp.birthDate?.split('T')[0] || '',
          birthPlace: emp.birthPlace || '', gender: emp.gender, civilStatus: emp.civilStatus,
          nationality: emp.nationality, religion: emp.religion || '', bloodType: emp.bloodType || '',
          personalEmail: emp.personalEmail || '', mobileNumber: emp.mobileNumber || '', homePhone: emp.homePhone || '',
        })}
        onCancel={cancelEdit}
        onSave={saveSection}
        saving={saving}
      >
        {editingSection === 'personal' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <TextField label="First Name" maxLength={100} value={editForm.firstName} onChange={(e) => updateField('firstName', e.target.value)} />
            <TextField label="Middle Name" maxLength={100} value={editForm.middleName} onChange={(e) => updateField('middleName', e.target.value)} />
            <TextField label="Last Name" maxLength={100} value={editForm.lastName} onChange={(e) => updateField('lastName', e.target.value)} />
            <TextField label="Name Extension" maxLength={10} value={editForm.nameExtension} onChange={(e) => updateField('nameExtension', e.target.value)} />
            <TextField label="Birth Date" type="date" value={editForm.birthDate} onChange={(e) => updateField('birthDate', e.target.value)} />
            <TextField label="Birth Place" maxLength={255} value={editForm.birthPlace} onChange={(e) => updateField('birthPlace', e.target.value)} />
            <Select label="Gender" value={editForm.gender} onChange={(e) => updateField('gender', e.target.value)}
              options={[{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }]} />
            <Select label="Civil Status" value={editForm.civilStatus} onChange={(e) => updateField('civilStatus', e.target.value)}
              options={['Single','Married','Widowed','Separated','Annulled'].map((v) => ({ value: v, label: v }))} />
            <TextField label="Nationality" maxLength={50} value={editForm.nationality} onChange={(e) => updateField('nationality', e.target.value)} />
            <TextField label="Religion" maxLength={50} value={editForm.religion} onChange={(e) => updateField('religion', e.target.value)} />
            <Select label="Blood Type" value={editForm.bloodType} onChange={(e) => updateField('bloodType', e.target.value)}
              options={['','O+','O-','A+','A-','B+','B-','AB+','AB-'].map((v) => ({ value: v, label: v || 'None' }))} />
            <TextField label="Personal Email" maxLength={255} type="email" value={editForm.personalEmail} onChange={(e) => updateField('personalEmail', e.target.value)} />
            <TextField label="Mobile" maxLength={20} value={editForm.mobileNumber} onChange={(e) => updateField('mobileNumber', e.target.value)} />
            <TextField label="Home Phone" maxLength={20} value={editForm.homePhone} onChange={(e) => updateField('homePhone', e.target.value)} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <ViewRow label="First Name" value={emp.firstName} />
            <ViewRow label="Middle Name" value={blank(emp.middleName)} />
            <ViewRow label="Last Name" value={emp.lastName} />
            <ViewRow label="Name Extension" value={blank(emp.nameExtension)} />
            <ViewRow label="Birth Date" value={fmtDate(emp.birthDate)} />
            <ViewRow label="Birth Place" value={blank(emp.birthPlace)} />
            <ViewRow label="Gender" value={emp.gender} />
            <ViewRow label="Civil Status" value={emp.civilStatus} />
            <ViewRow label="Nationality" value={emp.nationality} />
            <ViewRow label="Religion" value={blank(emp.religion)} />
            <ViewRow label="Blood Type" value={blank(emp.bloodType)} />
            <ViewRow label="Email" value={blank(emp.personalEmail)} />
            <ViewRow label="Mobile" value={blank(emp.mobileNumber)} />
            <ViewRow label="Home Phone" value={blank(emp.homePhone)} />
          </div>
        )}
      </EditableSection>
      </div>

      {/* ── Employment Details ── */}
      <EditableSection
        title="Employment Details"
        editing={editingSection === 'employment'}
        onEdit={() => startEdit('employment', {
          dateHired: emp.dateHired?.split('T')[0] || '',
          dateRegularized: emp.dateRegularized?.split('T')[0] || '',
          employmentTypeId: emp.employmentTypeId,
          employmentStatus: emp.employmentStatus,
          departmentId: emp.departmentId || '',
          managerId: emp.managerId || '',
        })}
        onCancel={cancelEdit}
        onSave={saveSection}
        saving={saving}
      >
        {editingSection === 'employment' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <TextField label="Hire Date" type="date" value={editForm.dateHired} onChange={(e) => updateField('dateHired', e.target.value)} />
            <TextField label="Regularization Date" type="date" value={editForm.dateRegularized} onChange={(e) => updateField('dateRegularized', e.target.value)} />
            <Select label="Employment Type" value={editForm.employmentTypeId} onChange={(e) => updateField('employmentTypeId', e.target.value)}
              options={empTypes.map((t) => ({ value: t.id, label: t.name }))} />
            <Select label="Status" value={editForm.employmentStatus} onChange={(e) => updateField('employmentStatus', e.target.value)}
              options={['Active','OnLeave','Suspended','Resigned','Terminated','Retired'].map((v) => ({ value: v, label: v }))} />
            <Select label="Department" value={editForm.departmentId} onChange={(e) => updateField('departmentId', e.target.value)}
              options={[{ value: '', label: 'None' }, ...depts.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }))]} />
            <Select label="Manager" value={editForm.managerId} onChange={(e) => updateField('managerId', e.target.value)}
              placeholder="Select manager"
              options={[{ value: '', label: 'None' }, ...managers.map((m) => ({ value: m.id, label: `${m.firstName} ${m.lastName}` }))]} />
          </div>
        ) : (
          <div>
            <ViewRow label="Employee Code" value={emp.employeeCode} />
            <ViewRow label="Hire Date" value={fmtDate(emp.dateHired)} />
            <ViewRow label="Regularized" value={fmtDate(emp.dateRegularized)} />
            <ViewRow label="Employment Type" value={emp.employmentType?.name ?? 'N/A'} />
            <ViewRow label="Status" value={emp.employmentStatus} />
            <ViewRow label="Department" value={emp.department?.name ?? 'N/A'} />
            <ViewRow label="Manager" value={emp.manager ? `${emp.manager.firstName} ${emp.manager.lastName}` : 'N/A'} />
            <ViewRow label="Position" value={emp.positions?.[0]?.position?.title ?? 'N/A'} />
          </div>
        )}
      </EditableSection>

      {/* ── Address ── */}
      <EditableSection
        title="Permanent Address"
        editing={editingSection === 'address'}
        onEdit={() => startEdit('address', {
          street: primaryAddr?.street || '',
          barangay: primaryAddr?.barangay || '',
          city: primaryAddr?.cityMunicipality || '',
          province: primaryAddr?.province || '',
          region: primaryAddr?.region || '',
          zipCode: primaryAddr?.zipCode || '',
        })}
        onCancel={cancelEdit}
        onSave={saveSection}
        saving={saving}
      >
        {editingSection === 'address' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <TextField label="Street" maxLength={255} value={editForm.street} onChange={(e) => updateField('street', e.target.value)} />
            <TextField label="Barangay" maxLength={100} value={editForm.barangay} onChange={(e) => updateField('barangay', e.target.value)} />
            <TextField label="City / Municipality" maxLength={100} value={editForm.city} onChange={(e) => updateField('city', e.target.value)} />
            <TextField label="Province" maxLength={100} value={editForm.province} onChange={(e) => updateField('province', e.target.value)} />
            <TextField label="Region" maxLength={100} value={editForm.region} onChange={(e) => updateField('region', e.target.value)} />
            <TextField label="ZIP Code" maxLength={4} value={editForm.zipCode} onChange={(e) => updateField('zipCode', e.target.value)} />
          </div>
        ) : (
          <div>
            <ViewRow label="Street" value={blank(primaryAddr?.street)} />
            <ViewRow label="Barangay" value={blank(primaryAddr?.barangay)} />
            <ViewRow label="City" value={blank(primaryAddr?.cityMunicipality)} />
            <ViewRow label="Province" value={blank(primaryAddr?.province)} />
            <ViewRow label="Region" value={blank(primaryAddr?.region)} />
            <ViewRow label="ZIP Code" value={blank(primaryAddr?.zipCode)} />
          </div>
        )}
      </EditableSection>

      {/* ── Government IDs ── */}
      <EditableSection
        title="Government IDs"
        editing={editingSection === 'government'}
        onEdit={() => startEdit('government', {
          sssNumber: emp.governmentId?.sssNumber || '',
          philhealthNumber: emp.governmentId?.philhealthNumber || '',
          pagibigNumber: emp.governmentId?.pagibigNumber || '',
          tin: emp.governmentId?.tin || '',
        })}
        onCancel={cancelEdit}
        onSave={saveSection}
        saving={saving}
      >
        {editingSection === 'government' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <TextField label="SSS Number" maxLength={20} value={editForm.sssNumber} onChange={(e) => updateField('sssNumber', e.target.value)} />
            <TextField label="PhilHealth Number" maxLength={20} value={editForm.philhealthNumber} onChange={(e) => updateField('philhealthNumber', e.target.value)} />
            <TextField label="Pag-IBIG Number" maxLength={20} value={editForm.pagibigNumber} onChange={(e) => updateField('pagibigNumber', e.target.value)} />
            <TextField label="TIN" maxLength={20} value={editForm.tin} onChange={(e) => updateField('tin', e.target.value)} />
          </div>
        ) : (
          <div>
            <ViewRow label="SSS" value={blank(emp.governmentId?.sssNumber)} />
            <ViewRow label="PhilHealth" value={blank(emp.governmentId?.philhealthNumber)} />
            <ViewRow label="Pag-IBIG" value={blank(emp.governmentId?.pagibigNumber)} />
            <ViewRow label="TIN" value={blank(emp.governmentId?.tin)} />
          </div>
        )}
      </EditableSection>

      {/* ── Emergency Contact ── */}
      <EditableSection
        title="Emergency Contact"
        editing={editingSection === 'emergency'}
        onEdit={() => startEdit('emergency', {
          ecName: primaryContact?.fullName || '',
          ecRelationship: primaryContact?.relationship || '',
          ecMobile: primaryContact?.mobileNumber || '',
        })}
        onCancel={cancelEdit}
        onSave={saveSection}
        saving={saving}
      >
        {editingSection === 'emergency' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <TextField label="Full Name" maxLength={200} value={editForm.ecName} onChange={(e) => updateField('ecName', e.target.value)} />
            <TextField label="Relationship" maxLength={50} value={editForm.ecRelationship} onChange={(e) => updateField('ecRelationship', e.target.value)} />
            <TextField label="Mobile Number" maxLength={20} value={editForm.ecMobile} onChange={(e) => updateField('ecMobile', e.target.value)} />
          </div>
        ) : (
          <div>
            <ViewRow label="Name" value={blank(primaryContact?.fullName)} />
            <ViewRow label="Relationship" value={blank(primaryContact?.relationship)} />
            <ViewRow label="Mobile" value={blank(primaryContact?.mobileNumber)} />
          </div>
        )}
      </EditableSection>

      {/* ── Education ── */}
      {emp.education && emp.education.length > 0 && (
        <ListCard title="Education">
          {emp.education.map((e) => (
            <div key={e.id} className="py-2 border-b border-gray-100 last:border-0">
              <p className="text-sm font-medium text-gray-800">{e.degreeCourse}</p>
              <p className="text-xs text-gray-500">{e.schoolName} &middot; {e.level}
                {e.yearGraduated ? ` (${e.yearGraduated})` : ''}
                {e.honors ? ` — ${e.honors}` : ''}
              </p>
            </div>
          ))}
        </ListCard>
      )}

      {/* ── Work History ── */}
      {emp.workHistory && emp.workHistory.length > 0 && (
        <ListCard title="Work History">
          {emp.workHistory.map((w) => (
            <div key={w.id} className="py-2 border-b border-gray-100 last:border-0">
              <p className="text-sm font-medium text-gray-800">{w.position} at {w.companyName}</p>
              <p className="text-xs text-gray-500">
                {fmtDate(w.startDate)} — {fmtDate(w.endDate)}
                {w.reasonForLeaving ? ` · ${w.reasonForLeaving}` : ''}
              </p>
            </div>
          ))}
        </ListCard>
      )}

      {/* ── Skills ── */}
      {emp.skills && emp.skills.length > 0 && (
        <ListCard title="Skills">
          <div className="flex flex-wrap gap-2">
            {emp.skills.map((s) => (
              <span key={s.id} className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                {s.skillName}
                <span className="text-blue-400">· {s.proficiency}</span>
                {s.yearsExperience > 0 && <span className="text-blue-400">· {s.yearsExperience}y</span>}
              </span>
            ))}
          </div>
        </ListCard>
      )}

      {/* ── Certifications ── */}
      {emp.certifications && emp.certifications.length > 0 && (
        <ListCard title="Certifications">
          {emp.certifications.map((c) => (
            <div key={c.id} className="py-2 border-b border-gray-100 last:border-0">
              <p className="text-sm font-medium text-gray-800">{c.name}</p>
              <p className="text-xs text-gray-500">
                {c.issuingOrganization} · Obtained {fmtDate(c.dateObtained)}
                {c.expiryDate ? ` · Expires ${fmtDate(c.expiryDate)}` : ''}
              </p>
            </div>
          ))}
        </ListCard>
      )}

      {/* ── Dependents ── */}
      {emp.dependents && emp.dependents.length > 0 && (
        <ListCard title="Dependents">
          {emp.dependents.map((d) => (
            <div key={d.id} className="py-2 border-b border-gray-100 last:border-0">
              <p className="text-sm font-medium text-gray-800">
                {d.fullName}
                {d.isQualifiedDependent && <span className="ml-2 text-xs text-green-600 font-normal">Qualified</span>}
                {d.isDisabled && <span className="ml-2 text-xs text-orange-600 font-normal">PWD</span>}
              </p>
              <p className="text-xs text-gray-500">{d.relationship} · Born {fmtDate(d.birthDate)}</p>
            </div>
          ))}
        </ListCard>
      )}

      {/* ── Salary History ── */}
      {emp.salaries && emp.salaries.length > 0 && (
        <ListCard title="Salary History">
          {emp.salaries.map((s) => (
            <div key={s.id} className="py-2 border-b border-gray-100 last:border-0">
              <p className="text-sm font-medium text-gray-800">
                ₱{parseFloat(s.basicSalary).toLocaleString()}/mo
                {s.hourlyRate ? <span className="text-xs text-gray-500 ml-2">(₱{parseFloat(s.hourlyRate).toLocaleString()}/hr)</span> : null}
              </p>
              <p className="text-xs text-gray-500">
                Effective {fmtDate(s.effectiveDate)}
                {s.endDate ? ` — ${fmtDate(s.endDate)}` : ' (current)'}
                {s.allowances !== '0' ? ` · Allowances: ₱${parseFloat(s.allowances).toLocaleString()}` : ''}
              </p>
              <p className="text-xs text-gray-400">{s.changeReason}</p>
            </div>
          ))}
        </ListCard>
      )}

      {/* ── Shifts ── */}
      {emp.shifts && emp.shifts.length > 0 && (
        <ListCard title="Work Shifts">
          {emp.shifts.map((es) => (
            <div key={es.id} className="py-2 border-b border-gray-100 last:border-0">
              <p className="text-sm font-medium text-gray-800">
                {es.shift?.name ?? 'Unknown'} {es.shift?.isNightShift && <span className="text-xs text-purple-600 font-normal ml-1">🌙 Night</span>}
              </p>
              <p className="text-xs text-gray-500">
                {es.shift?.startTime} — {es.shift?.endTime} ({es.shift?.expectedHours}h)
                · Since {fmtDate(es.effectiveDate)}
                {es.endDate ? ` — ${fmtDate(es.endDate)}` : ' (current)'}
              </p>
            </div>
          ))}
        </ListCard>
      )}

      {/* ── Benefits ── */}
      {emp.benefits && emp.benefits.length > 0 && (
        <ListCard title="Benefits">
          {emp.benefits.map((b) => (
            <div key={b.id} className="py-2 border-b border-gray-100 last:border-0">
              <p className="text-sm font-medium text-gray-800">{b.benefitType}</p>
              <p className="text-xs text-gray-500">
                Enrolled {fmtDate(b.enrolledAt)}
                {b.terminatedAt ? ` · Terminated ${fmtDate(b.terminatedAt)}` : ' (active)'}
                {b.provider ? ` · ${b.provider}` : ''}
              </p>
              <p className="text-xs text-gray-400">
                EE share: ₱{parseFloat(b.monthlyEmployeeShare).toLocaleString()}
                &nbsp;· ER share: ₱{parseFloat(b.monthlyEmployerShare).toLocaleString()}
                {b.referenceNumber ? ` · Ref: ${b.referenceNumber}` : ''}
              </p>
            </div>
          ))}
        </ListCard>
      )}

      </div>{/* end card grid */}

      {/* Bottom spacer */}
      <div className="h-8" />
    </div>
  )
}
