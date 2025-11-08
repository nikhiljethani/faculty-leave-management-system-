import { format, addDays, subDays, startOfYear } from 'date-fns'

export type UserRole = 'admin' | 'faculty'
export type LeaveType = 'CL' | 'EL' | 'ML' | 'OD' | 'SL' | 'PL'
export type LeaveStatus = 'pending' | 'approved' | 'rejected'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  department: string
  position: string
  managerId?: string
  avatar?: string
}

export interface LeaveBalance {
  userId: string
  leaveType: LeaveType
  total: number
  used: number
  remaining: number
  carryForward?: number
}

export interface LeaveRequest {
  id: string
  userId: string
  leaveType: LeaveType
  startDate: string
  endDate: string
  days: number
  partialDay?: boolean
  reason: string
  status: LeaveStatus
  approverId?: string
  submittedAt: string
  reviewedAt?: string
  comments?: string
  attachment?: string
}

export interface LeavePolicy {
  id: string
  leaveType: LeaveType
  name: string
  maxDays: number
  carryForward: boolean
  requiresApproval: boolean
  description: string
}

export interface Department {
  id: string
  name: string
  code: string
  headId: string
}

export interface Holiday {
  id: string
  name: string
  date: string
  type: 'national' | 'regional' | 'institutional'
}

// Mock Users
export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Dr. Sarah Johnson',
    email: 'sarah.johnson@university.edu',
    role: 'admin',
    department: 'Administration',
    position: 'HR Director',
  },
  {
    id: '2',
    name: 'Prof. Michael Chen',
    email: 'michael.chen@university.edu',
    role: 'faculty',
    department: 'Computer Science',
    position: 'Professor',
    managerId: '1',
  },
  {
    id: '3',
    name: 'Dr. Emily Rodriguez',
    email: 'emily.rodriguez@university.edu',
    role: 'faculty',
    department: 'Mathematics',
    position: 'Associate Professor',
    managerId: '1',
  },
  {
    id: '4',
    name: 'Prof. David Kim',
    email: 'david.kim@university.edu',
    role: 'faculty',
    department: 'Physics',
    position: 'Professor',
    managerId: '1',
  },
  {
    id: '5',
    name: 'Dr. Lisa Wang',
    email: 'lisa.wang@university.edu',
    role: 'faculty',
    department: 'Computer Science',
    position: 'Assistant Professor',
    managerId: '2',
  },
  {
    id: '6',
    name: 'Prof. James Anderson',
    email: 'james.anderson@university.edu',
    role: 'faculty',
    department: 'Mathematics',
    position: 'Professor',
    managerId: '3',
  },
  {
    id: '7',
    name: 'Dr. Maria Garcia',
    email: 'maria.garcia@university.edu',
    role: 'faculty',
    department: 'Physics',
    position: 'Associate Professor',
    managerId: '4',
  },
  {
    id: '8',
    name: 'Prof. Robert Taylor',
    email: 'robert.taylor@university.edu',
    role: 'faculty',
    department: 'Chemistry',
    position: 'Professor',
    managerId: '1',
  },
  {
    id: '9',
    name: 'Dr. Jennifer Brown',
    email: 'jennifer.brown@university.edu',
    role: 'faculty',
    department: 'Biology',
    position: 'Associate Professor',
    managerId: '1',
  },
  {
    id: '10',
    name: 'Prof. William Davis',
    email: 'william.davis@university.edu',
    role: 'faculty',
    department: 'Computer Science',
    position: 'Professor',
    managerId: '2',
  },
  {
    id: '11',
    name: 'Dr. Patricia Miller',
    email: 'patricia.miller@university.edu',
    role: 'faculty',
    department: 'Mathematics',
    position: 'Assistant Professor',
    managerId: '3',
  },
  {
    id: '12',
    name: 'Prof. Richard Wilson',
    email: 'richard.wilson@university.edu',
    role: 'faculty',
    department: 'Physics',
    position: 'Professor',
    managerId: '4',
  },
  {
    id: '13',
    name: 'Dr. Susan Moore',
    email: 'susan.moore@university.edu',
    role: 'faculty',
    department: 'Chemistry',
    position: 'Associate Professor',
    managerId: '8',
  },
  {
    id: '14',
    name: 'Prof. Thomas Jackson',
    email: 'thomas.jackson@university.edu',
    role: 'faculty',
    department: 'Biology',
    position: 'Professor',
    managerId: '9',
  },
  {
    id: '15',
    name: 'Dr. Nancy White',
    email: 'nancy.white@university.edu',
    role: 'faculty',
    department: 'Computer Science',
    position: 'Assistant Professor',
    managerId: '2',
  },
]

// Mock Leave Balances
export const mockLeaveBalances: LeaveBalance[] = [
  { userId: '2', leaveType: 'CL', total: 12, used: 3, remaining: 9 },
  { userId: '2', leaveType: 'EL', total: 15, used: 5, remaining: 10 },
  { userId: '2', leaveType: 'ML', total: 90, used: 0, remaining: 90 },
  { userId: '3', leaveType: 'CL', total: 12, used: 7, remaining: 5 },
  { userId: '3', leaveType: 'EL', total: 15, used: 2, remaining: 13 },
  { userId: '4', leaveType: 'CL', total: 12, used: 4, remaining: 8 },
  { userId: '4', leaveType: 'EL', total: 15, used: 8, remaining: 7 },
  { userId: '5', leaveType: 'CL', total: 12, used: 2, remaining: 10 },
  { userId: '5', leaveType: 'EL', total: 15, used: 1, remaining: 14 },
]

// Mock Leave Policies
export const mockPolicies: LeavePolicy[] = [
  {
    id: '1',
    leaveType: 'CL',
    name: 'Casual Leave',
    maxDays: 12,
    carryForward: false,
    requiresApproval: true,
    description: 'For personal or casual purposes. Maximum 12 days per year.',
  },
  {
    id: '2',
    leaveType: 'EL',
    name: 'Earned Leave',
    maxDays: 15,
    carryForward: true,
    requiresApproval: true,
    description: 'Earned leave that can be carried forward up to 30 days.',
  },
  {
    id: '3',
    leaveType: 'ML',
    name: 'Medical Leave',
    maxDays: 90,
    carryForward: false,
    requiresApproval: true,
    description: 'For medical reasons. Requires medical certificate for more than 3 days.',
  },
  {
    id: '4',
    leaveType: 'OD',
    name: 'On Duty',
    maxDays: 30,
    carryForward: false,
    requiresApproval: true,
    description: 'For official duties, conferences, seminars, etc.',
  },
  {
    id: '5',
    leaveType: 'SL',
    name: 'Sick Leave',
    maxDays: 10,
    carryForward: false,
    requiresApproval: false,
    description: 'For short-term illness. No approval required for up to 2 days.',
  },
  {
    id: '6',
    leaveType: 'PL',
    name: 'Personal Leave',
    maxDays: 5,
    carryForward: false,
    requiresApproval: true,
    description: 'For personal emergencies. Requires prior approval.',
  },
]

// Mock Departments
export const mockDepartments: Department[] = [
  { id: '1', name: 'Computer Science', code: 'CS', headId: '2' },
  { id: '2', name: 'Mathematics', code: 'MATH', headId: '3' },
  { id: '3', name: 'Physics', code: 'PHY', headId: '4' },
  { id: '4', name: 'Chemistry', code: 'CHEM', headId: '8' },
  { id: '5', name: 'Biology', code: 'BIO', headId: '9' },
  { id: '6', name: 'Administration', code: 'ADMIN', headId: '1' },
]

// Mock Holidays
const currentYear = new Date().getFullYear()
export const mockHolidays: Holiday[] = [
  { id: '1', name: 'New Year', date: `${currentYear}-01-01`, type: 'national' },
  { id: '2', name: 'Independence Day', date: `${currentYear}-07-04`, type: 'national' },
  { id: '3', name: 'Labor Day', date: `${currentYear}-09-02`, type: 'national' },
  { id: '4', name: 'Thanksgiving', date: `${currentYear}-11-28`, type: 'national' },
  { id: '5', name: 'Christmas', date: `${currentYear}-12-25`, type: 'national' },
  { id: '6', name: 'Memorial Day', date: `${currentYear}-05-27`, type: 'national' },
  { id: '7', name: 'University Day', date: `${currentYear}-03-15`, type: 'institutional' },
  { id: '8', name: 'Founders Day', date: `${currentYear}-06-10`, type: 'institutional' },
  { id: '9', name: 'Spring Break', date: `${currentYear}-04-10`, type: 'institutional' },
  { id: '10', name: 'Winter Break', date: `${currentYear}-12-20`, type: 'institutional' },
]

// Generate mock leave requests for the past 12 months
const generateMockRequests = (): LeaveRequest[] => {
  const requests: LeaveRequest[] = []
  const startDate = startOfYear(new Date())
  
  // Generate requests for each faculty member
  const facultyIds = mockUsers.filter(u => u.role === 'faculty').map(u => u.id)
  
  facultyIds.forEach((userId, index) => {
    // Each faculty gets 3-8 requests over the year
    const numRequests = 3 + (index % 6)
    
    for (let i = 0; i < numRequests; i++) {
      const monthOffset = Math.floor(Math.random() * 12)
      const dayOffset = Math.floor(Math.random() * 28)
      const requestDate = addDays(startDate, monthOffset * 30 + dayOffset)
      const days = 1 + Math.floor(Math.random() * 5)
      const endDate = addDays(requestDate, days - 1)
      
      const statuses: LeaveStatus[] = ['pending', 'approved', 'rejected']
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      
      const leaveTypes: LeaveType[] = ['CL', 'EL', 'ML', 'OD', 'SL']
      const leaveType = leaveTypes[Math.floor(Math.random() * leaveTypes.length)]
      
      requests.push({
        id: `req-${userId}-${i}`,
        userId,
        leaveType,
        startDate: format(requestDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
        days,
        reason: `Sample reason for ${leaveType} leave`,
        status,
        approverId: '1',
        submittedAt: format(subDays(requestDate, 2), "yyyy-MM-dd'T'HH:mm:ss"),
        reviewedAt: status !== 'pending' ? format(addDays(requestDate, -1), "yyyy-MM-dd'T'HH:mm:ss") : undefined,
        comments: status !== 'pending' ? 'Approved/Rejected by admin' : undefined,
      })
    }
  })
  
  return requests.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
}

export const mockLeaveRequests = generateMockRequests()

