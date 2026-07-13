import type { Document as EmpDocument } from './types'

export const documents: EmpDocument[] = [
  { id: 1, employeeId: 1, name: 'Employment Contract', category: 'Contract', fileName: 'contract_james_smith.pdf', fileSize: 245760, uploadedBy: 7, uploadedDate: '2020-01-15', expiryDate: null, status: 'Active' },
  { id: 2, employeeId: 1, name: 'Passport Copy', category: 'ID', fileName: 'passport_james_smith.pdf', fileSize: 512000, uploadedBy: 7, uploadedDate: '2020-01-15', expiryDate: '2028-06-15', status: 'Active' },
  { id: 3, employeeId: 1, name: 'Bachelor\'s Degree', category: 'Certificate', fileName: 'degree_james_smith.pdf', fileSize: 350000, uploadedBy: 7, uploadedDate: '2020-01-15', expiryDate: null, status: 'Active' },
  { id: 4, employeeId: 2, name: 'Employment Contract', category: 'Contract', fileName: 'contract_mary_johnson.pdf', fileSize: 230000, uploadedBy: 7, uploadedDate: '2020-02-01', expiryDate: null, status: 'Active' },
  { id: 5, employeeId: 2, name: 'Driver License', category: 'ID', fileName: 'dl_mary_johnson.pdf', fileSize: 180000, uploadedBy: 7, uploadedDate: '2020-02-01', expiryDate: '2027-03-20', status: 'Active' },
  { id: 6, employeeId: 3, name: 'Employment Contract', category: 'Contract', fileName: 'contract_john_doe.pdf', fileSize: 220000, uploadedBy: 7, uploadedDate: '2021-06-01', expiryDate: null, status: 'Active' },
  { id: 7, employeeId: 3, name: 'W-4 Form', category: 'Tax', fileName: 'w4_john_doe.pdf', fileSize: 95000, uploadedBy: 7, uploadedDate: '2021-06-01', expiryDate: null, status: 'Active' },
  { id: 8, employeeId: 3, name: 'AWS Certification', category: 'Certificate', fileName: 'aws_cert_john_doe.pdf', fileSize: 400000, uploadedBy: 3, uploadedDate: '2022-08-15', expiryDate: '2027-08-15', status: 'Active' },
  { id: 9, employeeId: 5, name: 'Employment Contract', category: 'Contract', fileName: 'contract_jane_smith.pdf', fileSize: 215000, uploadedBy: 7, uploadedDate: '2021-07-15', expiryDate: null, status: 'Active' },
  { id: 10, employeeId: 5, name: 'Social Security Card', category: 'ID', fileName: 'ssn_jane_smith.pdf', fileSize: 120000, uploadedBy: 7, uploadedDate: '2021-07-15', expiryDate: null, status: 'Active' },
  { id: 11, employeeId: 7, name: 'Employment Contract', category: 'Contract', fileName: 'contract_hr_director.pdf', fileSize: 240000, uploadedBy: 1, uploadedDate: '2020-02-01', expiryDate: null, status: 'Active' },
  { id: 12, employeeId: 7, name: 'SHRM Certification', category: 'Certificate', fileName: 'shrm_hr_director.pdf', fileSize: 380000, uploadedBy: 1, uploadedDate: '2021-03-10', expiryDate: '2027-03-10', status: 'Active' },
  { id: 13, employeeId: 10, name: 'Employment Contract', category: 'Contract', fileName: 'contract_bob_wilson.pdf', fileSize: 225000, uploadedBy: 7, uploadedDate: '2021-02-20', expiryDate: null, status: 'Active' },
  { id: 14, employeeId: 10, name: 'Old Insurance Card', category: 'Other', fileName: 'insurance_old.pdf', fileSize: 85000, uploadedBy: 7, uploadedDate: '2021-02-20', expiryDate: '2025-12-31', status: 'Expired' },
  { id: 15, employeeId: 15, name: 'Employment Contract', category: 'Contract', fileName: 'contract_eng_mgr.pdf', fileSize: 230000, uploadedBy: 7, uploadedDate: '2020-03-10', expiryDate: null, status: 'Active' },
]

export function getDocumentsByEmployee(employeeId: number): EmpDocument[] {
  return documents.filter((d) => d.employeeId === employeeId)
}

export function getDocumentsByCategory(category: EmpDocument['category']): EmpDocument[] {
  return documents.filter((d) => d.category === category)
}
