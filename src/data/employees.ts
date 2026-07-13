import type { Employee } from './types'

const firstNames = ['James','Mary','Robert','Patricia','John','Jennifer','Michael','Linda','David','Elizabeth','William','Barbara','Richard','Susan','Joseph','Jessica','Thomas','Sarah','Christopher','Karen','Charles','Lisa','Daniel','Nancy','Matthew','Betty','Anthony','Margaret','Mark','Sandra','Donald','Ashley','Steven','Kimberly','Paul','Emily','Andrew','Donna','Joshua','Michelle','Kenneth','Carol','Kevin','Amanda','Brian','Dorothy','George','Melissa','Timothy','Deborah','Ronald','Stephanie','Edward','Rebecca','Jason','Sharon','Jeffrey','Laura','Ryan','Cynthia','Jacob','Kathleen','Gary','Amy','Nicholas','Angela','Eric','Shirley','Jonathan','Anna','Stephen','Brenda','Larry','Pamela','Justin','Emma','Brandon','Nicole','Benjamin','Helen','Samuel','Samantha','Raymond','Katherine','Gregory','Christine','Frank','Debra','Alexander','Rachel','Patrick','Carolyn','Jack','Janet','Dennis','Ruth','Jerry','Maria']

const lastNames = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Hernandez','Lopez','Gonzalez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin','Lee','Perez','Thompson','White','Harris','Sanchez','Clark','Ramirez','Lewis','Robinson','Walker','Young','Allen','King','Wright','Scott','Torres','Nguyen','Hill','Flores','Green','Adams','Nelson','Baker','Hall','Rivera','Campbell','Mitchell','Carter','Roberts']

const cities = ['San Francisco','New York','Austin','Seattle','Chicago','Denver','Boston','Portland','Los Angeles','Atlanta','Dallas','Phoenix','Miami','Nashville','Charlotte']
const states = ['CA','NY','TX','WA','IL','CO','MA','OR','GA','AZ','FL','TN','NC']

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] }
function randInt(min: number, max: number): number { return Math.floor(Math.random() * (max - min + 1)) + min }
function generatePhone(): string { return `+1 (${randInt(200,999)}) ${randInt(100,999)}-${randInt(1000,9999)}` }

function generateEmployee(id: number): Employee {
  const deptId = randInt(1, 10)
  const posId = positionsByDept[deptId]?.[randInt(0, positionsByDept[deptId].length - 1)] ?? 12

  const hireYear = randInt(2018, 2025)
  const hireMonth = randInt(1, 12)
  const hireDay = randInt(1, 28)
  const hireDate = `${hireYear}-${String(hireMonth).padStart(2,'0')}-${String(hireDay).padStart(2,'0')}`

  const dob = `${randInt(1975, 2002)}-${String(randInt(1,12)).padStart(2,'0')}-${String(randInt(1,28)).padStart(2,'0')}`
  const firstName = pick(firstNames)
  const lastName = pick(lastNames)
  const cityIdx = randInt(0, cities.length - 1)

  const salariesByDept: Record<number, [number, number]> = {
    1: [180000, 450000], 2: [40000, 200000], 3: [45000, 250000], 4: [50000, 220000],
    5: [40000, 200000], 6: [35000, 220000], 7: [40000, 220000], 8: [35000, 200000],
    9: [60000, 250000], 10: [30000, 180000],
  }
  const [minS, maxS] = salariesByDept[deptId] ?? [35000, 150000]

  return {
    id,
    employeeId: `EMP-${String(id).padStart(4, '0')}`,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${id}@company.com`,
    phone: generatePhone(),
    dateOfBirth: dob,
    gender: pick(['Male','Male','Male','Female','Female','Female','Other']),
    maritalStatus: pick(['Single','Single','Single','Married','Married','Divorced','Widowed']),
    nationality: 'United States',
    address: `${randInt(100,9999)} ${pick(['Main St','Oak Ave','Elm Rd','Park Blvd','Lake Dr','Pine Ln','Maple Ct','Cedar Way','River Rd','Hill St'])}`,
    city: cities[cityIdx],
    state: states[cityIdx],
    zipCode: String(randInt(10000, 99999)),
    departmentId: deptId,
    positionId: posId,
    managerId: id <= 10 ? null : randInt(1, Math.min(id - 1, 20)),
    hireDate,
    employmentType: pick(['Full-time','Full-time','Full-time','Full-time','Full-time','Part-time','Contract','Intern']),
    employmentStatus: pick(['Active','Active','Active','Active','Active','Active','Active','On Leave','Active','Active']),
    salary: randInt(minS, maxS),
    bankName: pick(['Chase','Bank of America','Wells Fargo','Citibank','US Bank','PNC Bank','TD Bank']),
    bankAccount: `${randInt(100000000, 999999999)}`,
    taxId: `${randInt(100, 999)}-${randInt(10, 99)}-${randInt(1000, 9999)}`,
    emergencyContactName: `${pick(firstNames)} ${pick(lastNames)}`,
    emergencyContactPhone: generatePhone(),
    emergencyContactRelation: pick(['Spouse','Parent','Sibling','Friend','Child']),
    avatar: '',
  }
}

const positionsByDept: Record<number, number[]> = {
  1: [1,2,3,4],
  2: [5,6,7,8],
  3: [9,10,11,12,13,14,15],
  4: [16,17,18],
  5: [19,20,21],
  6: [22,23,24,25],
  7: [26,27,28,29],
  8: [30,31,32,33],
  9: [34,35,36],
  10: [37,38,39],
}

// Generate ~50 demo employees
export const employees: Employee[] = Array.from({ length: 50 }, (_, i) => generateEmployee(i + 1))

// ── Demo overrides: fix relationships for our test users ──
const override = (id: number, over: Partial<Employee>) => {
  const emp = employees.find((e) => e.id === id)
  if (emp) Object.assign(emp, over)
}
// eng.manager (emp 15) — Engineering Manager, reports to no one (department head)
override(15, { firstName: 'Robert', lastName: 'Cruz', email: 'robert.cruz@company.com', departmentId: 3, positionId: 10, managerId: null })
// Employees 16–19 report to eng.manager (emp 15)
override(16, { managerId: 15, departmentId: 3 })
override(17, { managerId: 15, departmentId: 3 })
override(18, { managerId: 15, departmentId: 3 })
override(19, { managerId: 15, departmentId: 3 })
override(20, { managerId: 15, departmentId: 3 })
// john.doe (emp 3) — regular employee, reports to emp 15
override(3, { firstName: 'John', lastName: 'Doe', email: 'john.doe@company.com', departmentId: 3, positionId: 12, managerId: 15 })
// jane.smith (emp 5) — regular employee, reports to emp 15
override(5, { firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@company.com', departmentId: 3, positionId: 13, managerId: 15 })
// hr.director (emp 7) — HR Director
override(7, { firstName: 'Maria', lastName: 'Santos', email: 'maria.santos@company.com', departmentId: 2, positionId: 5, managerId: null })
// bob.wilson (emp 10) — another manager
override(10, { firstName: 'Bob', lastName: 'Wilson', email: 'bob.wilson@company.com', departmentId: 4, positionId: 17, managerId: null })
// admin (emp 1) — CEO
override(1, { firstName: 'Juan', lastName: 'Dela Cruz', email: 'juan.delacruz@company.com', departmentId: 1, positionId: 1, managerId: null })

export function getEmployeesByDepartment(departmentId: number): Employee[] {
  return employees.filter((e) => e.departmentId === departmentId)
}

export function getEmployeeById(id: number): Employee | undefined {
  return employees.find((e) => e.id === id)
}
