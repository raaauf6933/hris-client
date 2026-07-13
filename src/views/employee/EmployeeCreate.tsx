import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import TextField from '../../components/TextField'
import Select from '../../components/Select'
import Card from '../../components/Card'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  createNewEmployee,
  fetchManagers,
  fetchDepartments,
  fetchEmpTypes,
} from '../../store/employeeSlice'
import { SaveIcon } from "lucide-react"

// ── Form Sections ──

type FormSection = 'personal' | 'employment' | 'address' | 'government' | 'emergency' | 'education' | 'skills' | 'salary'

const sectionLabels: Record<FormSection, string> = {
  personal: 'Personal',
  employment: 'Employment',
  address: 'Address',
  government: 'Gov IDs',
  emergency: 'Emergency',
  education: 'Education',
  skills: 'Skills',
  salary: 'Salary',
}

// ── Default Form State ──

function defaultForm() {
  return {
    // Personal
    firstName: '', middleName: '', lastName: '', nameExtension: '',
    birthDate: '', birthPlace: '',
    gender: 'Male' as const, civilStatus: 'Single' as const,
    nationality: 'Filipino', religion: '', bloodType: '',
    personalEmail: '', mobileNumber: '', homePhone: '',
    // Employment
    dateHired: '', dateRegularized: '',
    employmentTypeId: '', employmentStatus: 'Active' as const,
    departmentId: '', positionId: '', managerId: '',
    // Address
    addrStreet: '', addrBarangay: '', addrCity: '', addrProvince: '', addrRegion: '', addrZip: '',
    // Government IDs
    sssNumber: '', philhealthNumber: '', pagibigNumber: '', tin: '',
    // Emergency Contact
    ecName: '', ecRelationship: '', ecMobile: '',
  }
}

// ── Main Component ──

export default function EmployeeCreateView() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const [form, setForm] = useState(defaultForm)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] = useState<FormSection>('personal')

  // Dropdowns from Redux
  const managerOptions = useAppSelector((s) => s.employee.managers)
  const deptOptions = useAppSelector((s) => s.employee.departments)
  const empTypeOptions = useAppSelector((s) => s.employee.employmentTypes)
  const saving = useAppSelector((s) => s.employee.saving)
  const dropdownsLoaded = managerOptions.length > 0 || deptOptions.length > 0

  // List entry state (local)
  const [eduList, setEduList] = useState<{ level: string; schoolName: string; degreeCourse: string; yearGraduated: string }[]>([])
  const [skillList, setSkillList] = useState<{ skillName: string; proficiency: string; yearsExperience: string }[]>([])
  const [salaryList, setSalaryList] = useState<{ basicSalary: string; effectiveDate: string; changeReason: string }[]>([])

  useEffect(() => {
    dispatch(fetchManagers())
    dispatch(fetchDepartments())
    dispatch(fetchEmpTypes())
  }, [dispatch])

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = async () => {
    if (!form.firstName || !form.lastName || !form.birthDate || !form.dateHired) {
      setError('Fill in all required fields (First Name, Last Name, Birth Date, Hire Date)')
      return
    }
    setError('')
    try {
      const payload: Record<string, unknown> = {
        firstName: form.firstName,
        middleName: form.middleName || undefined,
        lastName: form.lastName,
        nameExtension: form.nameExtension || undefined,
        birthDate: form.birthDate,
        birthPlace: form.birthPlace || undefined,
        gender: form.gender,
        civilStatus: form.civilStatus,
        nationality: form.nationality,
        religion: form.religion || undefined,
        bloodType: form.bloodType || undefined,
        personalEmail: form.personalEmail || undefined,
        mobileNumber: form.mobileNumber || undefined,
        homePhone: form.homePhone || undefined,
        dateHired: form.dateHired,
        dateRegularized: form.dateRegularized || undefined,
        employmentTypeId: form.employmentTypeId || undefined,
        employmentStatus: form.employmentStatus,
        departmentId: form.departmentId || undefined,
        positionId: form.positionId || undefined,
        managerId: form.managerId || undefined,
      }

      // Address
      if (form.addrStreet || form.addrCity) {
        payload.addresses = [{
          type: 'Permanent',
          street: form.addrStreet || undefined,
          barangay: form.addrBarangay || undefined,
          cityMunicipality: form.addrCity || undefined,
          province: form.addrProvince || undefined,
          region: form.addrRegion || undefined,
          zipCode: form.addrZip || undefined,
          country: 'Philippines',
          isPrimary: true,
        }]
      }

      // Government IDs
      if (form.sssNumber || form.philhealthNumber || form.pagibigNumber || form.tin) {
        payload.governmentId = {
          sssNumber: form.sssNumber || undefined,
          philhealthNumber: form.philhealthNumber || undefined,
          pagibigNumber: form.pagibigNumber || undefined,
          tin: form.tin || undefined,
        }
      }

      // Emergency Contact
      if (form.ecName && form.ecMobile) {
        payload.emergencyContacts = [{
          fullName: form.ecName,
          relationship: form.ecRelationship || 'Not Specified',
          mobileNumber: form.ecMobile,
          isPrimary: true,
        }]
      }

      // Education
      if (eduList.length > 0) {
        payload.education = eduList.filter((e) => e.schoolName && e.degreeCourse).map((e) => ({
          level: e.level,
          schoolName: e.schoolName,
          degreeCourse: e.degreeCourse,
          yearGraduated: e.yearGraduated ? parseInt(e.yearGraduated) : undefined,
        }))
      }
      // Skills
      if (skillList.length > 0) {
        payload.skills = skillList.filter((s) => s.skillName).map((s) => ({
          skillName: s.skillName,
          proficiency: s.proficiency,
          yearsExperience: s.yearsExperience ? parseInt(s.yearsExperience) : 0,
        }))
      }
      // Salary
      if (salaryList.length > 0) {
        payload.salaries = salaryList.filter((s) => s.basicSalary).map((s) => ({
          basicSalary: s.basicSalary,
          effectiveDate: s.effectiveDate || form.dateHired,
          changeReason: s.changeReason || 'Initial salary',
        }))
      }

      await dispatch(createNewEmployee(payload as any)).unwrap()
      navigate('/employees', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create employee')
    }
  }

  // ── Section Navigation ──

  const sections: FormSection[] = ['personal', 'employment', 'address', 'government', 'emergency', 'education', 'skills', 'salary']
  const currentIdx = sections.indexOf(activeSection)

  const goTo = (section: FormSection) => setActiveSection(section)
  const goNext = () => { if (currentIdx < sections.length - 1) setActiveSection(sections[currentIdx + 1]) }
  const goPrev = () => { if (currentIdx > 0) setActiveSection(sections[currentIdx - 1]) }

  if (!dropdownsLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-gray-500">Loading form options...</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Add New Employee"
        subtitle={`Employee code will be auto-generated · Section ${currentIdx + 1} of ${sections.length}`}
      />

      {/* Error */}
      {error && (
        <Card padding="sm">
          <div className="text-red-600 text-sm flex items-center gap-2">
            <span>⚠ {error}</span>
            <Button variant="secondary" size="sm" onClick={() => setError('')}>Dismiss</Button>
          </div>
        </Card>
      )}

      {/* Section Tabs */}
      <div className="flex border-b border-gray-200 gap-0">
        {sections.map((s) => (
          <button
            key={s}
            onClick={() => goTo(s)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeSection === s
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {sectionLabels[s]}
          </button>
        ))}
      </div>

      {/* ── Personal Information ── */}
      {activeSection === 'personal' && (
        <Card padding="md">
          <div className="grid grid-cols-2 gap-4">
            <TextField label="First Name *" maxLength={100} value={form.firstName} onChange={(e) => set('firstName', e.target.value)} placeholder="Juan" />
            <TextField label="Middle Name" maxLength={100} value={form.middleName} onChange={(e) => set('middleName', e.target.value)} placeholder="Santos" />
            <TextField label="Last Name *" maxLength={100} value={form.lastName} onChange={(e) => set('lastName', e.target.value)} placeholder="Dela Cruz" />
            <TextField label="Name Extension" maxLength={10} value={form.nameExtension} onChange={(e) => set('nameExtension', e.target.value)} placeholder="Jr./Sr./III" />
            <TextField label="Birth Date *" type="date" value={form.birthDate} onChange={(e) => set('birthDate', e.target.value)} />
            <TextField label="Birth Place" maxLength={255} value={form.birthPlace} onChange={(e) => set('birthPlace', e.target.value)} placeholder="Manila" />
            <Select label="Gender" value={form.gender} onChange={(e) => set('gender', e.target.value)}
              options={[{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }]} />
            <Select label="Civil Status" value={form.civilStatus} onChange={(e) => set('civilStatus', e.target.value)}
              options={[
                { value: 'Single', label: 'Single' }, { value: 'Married', label: 'Married' },
                { value: 'Widowed', label: 'Widowed' }, { value: 'Separated', label: 'Separated' }, { value: 'Annulled', label: 'Annulled' },
              ]} />
            <TextField label="Nationality" maxLength={50} value={form.nationality} onChange={(e) => set('nationality', e.target.value)} />
            <TextField label="Religion" maxLength={50} value={form.religion} onChange={(e) => set('religion', e.target.value)} placeholder="Roman Catholic" />
            <Select label="Blood Type" value={form.bloodType} onChange={(e) => set('bloodType', e.target.value)}
              options={[
                { value: '', label: 'Select blood type...' },
                { value: 'O+', label: 'O+' }, { value: 'O-', label: 'O-' },
                { value: 'A+', label: 'A+' }, { value: 'A-', label: 'A-' },
                { value: 'B+', label: 'B+' }, { value: 'B-', label: 'B-' },
                { value: 'AB+', label: 'AB+' }, { value: 'AB-', label: 'AB-' },
              ]} />
            <TextField label="Personal Email" type="email" maxLength={255} value={form.personalEmail} onChange={(e) => set('personalEmail', e.target.value)} placeholder="juan@email.com" />
            <TextField label="Mobile Number" maxLength={20} value={form.mobileNumber} onChange={(e) => set('mobileNumber', e.target.value)} placeholder="0917-123-4567" />
            <TextField label="Home Phone" maxLength={20} value={form.homePhone} onChange={(e) => set('homePhone', e.target.value)} placeholder="(02) 8123-4567" />
          </div>
        </Card>
      )}

      {/* ── Employment Details ── */}
      {activeSection === 'employment' && (
        <Card padding="md">
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Hire Date *" type="date" value={form.dateHired} onChange={(e) => set('dateHired', e.target.value)} />
            <TextField label="Regularization Date" type="date" value={form.dateRegularized} onChange={(e) => set('dateRegularized', e.target.value)} />
            <Select label="Employment Type" value={form.employmentTypeId} onChange={(e) => set('employmentTypeId', e.target.value)}
              options={[
                { value: '', label: 'Select type...' },
                ...empTypeOptions.map((t) => ({ value: t.id, label: t.name })),
              ]} />
            <Select label="Employment Status" value={form.employmentStatus} onChange={(e) => set('employmentStatus', e.target.value)}
              options={[
                { value: 'Active', label: 'Active' }, { value: 'OnLeave', label: 'On Leave' },
              ]} />
            <Select label="Department" value={form.departmentId} onChange={(e) => set('departmentId', e.target.value)}
              placeholder="Select department"
              options={[
                { value: '', label: 'None' },
                ...deptOptions.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` })),
              ]} />
            <Select label="Manager" value={form.managerId} onChange={(e) => set('managerId', e.target.value)}
              placeholder="Select manager (optional)"
              options={[
                { value: '', label: 'None' },
                ...managerOptions.map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName} — ${e.department?.name ?? 'N/A'}` })),
              ]} />
          </div>
        </Card>
      )}

      {/* ── Address ── */}
      {activeSection === 'address' && (
        <Card padding="md">
          <p className="text-sm text-gray-500 mb-4">Permanent Address</p>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Street / House No." value={form.addrStreet} onChange={(e) => set('addrStreet', e.target.value)} placeholder="123 Rizal St." />
            <TextField label="Barangay" value={form.addrBarangay} onChange={(e) => set('addrBarangay', e.target.value)} placeholder="San Antonio" />
            <TextField label="City / Municipality" value={form.addrCity} onChange={(e) => set('addrCity', e.target.value)} placeholder="Quezon City" />
            <TextField label="Province" value={form.addrProvince} onChange={(e) => set('addrProvince', e.target.value)} placeholder="Metro Manila" />
            <TextField label="Region" value={form.addrRegion} onChange={(e) => set('addrRegion', e.target.value)} placeholder="NCR" />
            <TextField label="ZIP Code" maxLength={4} value={form.addrZip} onChange={(e) => set('addrZip', e.target.value)} placeholder="1100" />
          </div>
        </Card>
      )}

      {/* ── Government IDs ── */}
      {activeSection === 'government' && (
        <Card padding="md">
          <p className="text-sm text-gray-500 mb-4">Government-issued identification numbers</p>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="SSS Number" value={form.sssNumber} onChange={(e) => set('sssNumber', e.target.value)} placeholder="12-3456789-0" />
            <TextField label="PhilHealth Number" value={form.philhealthNumber} onChange={(e) => set('philhealthNumber', e.target.value)} placeholder="12-345678901-2" />
            <TextField label="Pag-IBIG Number" value={form.pagibigNumber} onChange={(e) => set('pagibigNumber', e.target.value)} placeholder="1234-5678-9012" />
            <TextField label="TIN" value={form.tin} onChange={(e) => set('tin', e.target.value)} placeholder="123-456-789" />
          </div>
        </Card>
      )}

      {/* ── Emergency Contact ── */}
      {activeSection === 'emergency' && (
        <Card padding="md">
          <p className="text-sm text-gray-500 mb-4">Primary emergency contact person</p>
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Full Name" value={form.ecName} onChange={(e) => set('ecName', e.target.value)} placeholder="Maria Dela Cruz" />
            <TextField label="Relationship" value={form.ecRelationship} onChange={(e) => set('ecRelationship', e.target.value)} placeholder="Spouse" />
            <TextField label="Mobile Number" value={form.ecMobile} onChange={(e) => set('ecMobile', e.target.value)} placeholder="0918-765-4321" />
          </div>
        </Card>
      )}

      {/* ── Education ── */}
      {activeSection === 'education' && (
        <Card padding="md">
          <p className="text-sm text-gray-500 mb-4">Add educational background</p>
          {eduList.map((e, i) => (
            <div key={i} className="grid grid-cols-2 gap-3 mb-3 p-3 bg-gray-50 rounded-lg">
              <Select label="Level" value={e.level} onChange={(ev) => { const n = [...eduList]; n[i].level = ev.target.value; setEduList(n) }}
                options={['Elementary','HighSchool','Vocational','Associate','Bachelors','Masters','Doctorate'].map((v) => ({ value: v, label: v }))} />
              <TextField label="Year Graduated" type="number" value={e.yearGraduated} onChange={(ev) => { const n = [...eduList]; n[i].yearGraduated = ev.target.value; setEduList(n) }} />
              <TextField label="School Name" value={e.schoolName} onChange={(ev) => { const n = [...eduList]; n[i].schoolName = ev.target.value; setEduList(n) }} placeholder="University of..." />
              <TextField label="Degree / Course" value={e.degreeCourse} onChange={(ev) => { const n = [...eduList]; n[i].degreeCourse = ev.target.value; setEduList(n) }} placeholder="BS Computer Science" />
              <button onClick={() => setEduList(eduList.filter((_, j) => j !== i))} className="text-red-500 text-xs hover:underline">Remove</button>
            </div>
          ))}
          <Button variant="secondary" size="sm" onClick={() => setEduList([...eduList, { level: 'Bachelors', schoolName: '', degreeCourse: '', yearGraduated: '' }])}>+ Add Education</Button>
        </Card>
      )}

      {/* ── Skills ── */}
      {activeSection === 'skills' && (
        <Card padding="md">
          <p className="text-sm text-gray-500 mb-4">Add professional skills</p>
          {skillList.map((s, i) => (
            <div key={i} className="grid grid-cols-3 gap-3 mb-3 p-3 bg-gray-50 rounded-lg">
              <TextField label="Skill Name" value={s.skillName} onChange={(ev) => { const n = [...skillList]; n[i].skillName = ev.target.value; setSkillList(n) }} placeholder="React" />
              <Select label="Proficiency" value={s.proficiency} onChange={(ev) => { const n = [...skillList]; n[i].proficiency = ev.target.value; setSkillList(n) }}
                options={['Beginner','Intermediate','Advanced','Expert'].map((v) => ({ value: v, label: v }))} />
              <TextField label="Years Exp." type="number" value={s.yearsExperience} onChange={(ev) => { const n = [...skillList]; n[i].yearsExperience = ev.target.value; setSkillList(n) }} />
              <button onClick={() => setSkillList(skillList.filter((_, j) => j !== i))} className="text-red-500 text-xs hover:underline col-span-3">Remove</button>
            </div>
          ))}
          <Button variant="secondary" size="sm" onClick={() => setSkillList([...skillList, { skillName: '', proficiency: 'Intermediate', yearsExperience: '' }])}>+ Add Skill</Button>
        </Card>
      )}

      {/* ── Salary ── */}
      {activeSection === 'salary' && (
        <Card padding="md">
          <p className="text-sm text-gray-500 mb-4">Initial salary information</p>
          {salaryList.map((s, i) => (
            <div key={i} className="grid grid-cols-2 gap-3 mb-3 p-3 bg-gray-50 rounded-lg">
              <TextField label="Basic Salary (₱)" type="number" value={s.basicSalary} onChange={(ev) => { const n = [...salaryList]; n[i].basicSalary = ev.target.value; setSalaryList(n) }} placeholder="50000" />
              <TextField label="Effective Date" type="date" value={s.effectiveDate} onChange={(ev) => { const n = [...salaryList]; n[i].effectiveDate = ev.target.value; setSalaryList(n) }} />
              <TextField label="Reason" value={s.changeReason} onChange={(ev) => { const n = [...salaryList]; n[i].changeReason = ev.target.value; setSalaryList(n) }} placeholder="Initial salary" />
              <button onClick={() => setSalaryList(salaryList.filter((_, j) => j !== i))} className="text-red-500 text-xs hover:underline">Remove</button>
            </div>
          ))}
          <Button variant="secondary" size="sm" onClick={() => setSalaryList([...salaryList, { basicSalary: '', effectiveDate: '', changeReason: 'Initial salary' }])}>+ Add Salary</Button>
        </Card>
      )}

      {/* ── Navigation Buttons ── */}
      <div className="flex justify-between pt-2">
        <div>
          <Button variant="secondary" onClick={() => navigate('/employees')}>
            Cancel
          </Button>
        </div>
        <div className="flex gap-3">
          {currentIdx > 0 && (
            <Button variant="secondary" onClick={goPrev}>
              ← Previous
            </Button>
          )}
          {currentIdx < sections.length - 1 ? (
            <Button onClick={goNext}>
              Next →
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={saving}>
              {saving ? 'Saving...' : <><SaveIcon size={16} className="inline-block mr-2" />Save Employee</>}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
