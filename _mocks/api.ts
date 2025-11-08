import { mockUsers, mockLeaveRequests, mockPolicies, mockDepartments, mockHolidays, mockLeaveBalances, type User, type LeaveRequest, type LeavePolicy, type Department, type Holiday, type LeaveBalance, type UserRole, type LeaveType, type LeaveStatus } from './data'

// Re-export types for consumers importing from this module
export type { User, LeaveRequest, LeavePolicy, Department, Holiday, LeaveBalance, UserRole, LeaveType, LeaveStatus } from './data'

// Simulate API delay
const delay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms))

// Storage simulation (localStorage)
const STORAGE_KEYS = {
  REQUESTS: 'flms_leave_requests',
  BALANCES: 'flms_leave_balances',
  USER: 'flms_current_user',
}

// Initialize storage
if (typeof window !== 'undefined') {
  if (!localStorage.getItem(STORAGE_KEYS.REQUESTS)) {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(mockLeaveRequests))
  }
  if (!localStorage.getItem(STORAGE_KEYS.BALANCES)) {
    localStorage.setItem(STORAGE_KEYS.BALANCES, JSON.stringify(mockLeaveBalances))
  }
}

// Auth API
export const authApi = {
  login: async (role: UserRole): Promise<User> => {
    await delay(300)
    const user = mockUsers.find(u => u.role === role) || mockUsers[0]
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
    }
    return user
  },
  
  logout: async (): Promise<void> => {
    await delay(200)
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.USER)
    }
  },
  
  getCurrentUser: async (): Promise<User | null> => {
    await delay(100)
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEYS.USER)
      if (stored) {
        return JSON.parse(stored)
      }
    }
    return null
  },
}

// Users API
export const usersApi = {
  getAll: async (): Promise<User[]> => {
    await delay(400)
    return mockUsers
  },
  
  getById: async (id: string): Promise<User | null> => {
    await delay(200)
    return mockUsers.find(u => u.id === id) || null
  },
  
  getByDepartment: async (department: string): Promise<User[]> => {
    await delay(300)
    return mockUsers.filter(u => u.department === department)
  },
}

// Leave Requests API
export const leaveRequestsApi = {
  getAll: async (): Promise<LeaveRequest[]> => {
    await delay(400)
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEYS.REQUESTS)
      if (stored) {
        return JSON.parse(stored)
      }
    }
    return mockLeaveRequests
  },
  
  getById: async (id: string): Promise<LeaveRequest | null> => {
    await delay(200)
    const requests = await leaveRequestsApi.getAll()
    return requests.find(r => r.id === id) || null
  },
  
  getByUserId: async (userId: string): Promise<LeaveRequest[]> => {
    await delay(300)
    const requests = await leaveRequestsApi.getAll()
    return requests.filter(r => r.userId === userId)
  },
  
  create: async (request: Omit<LeaveRequest, 'id' | 'submittedAt' | 'status'>): Promise<LeaveRequest> => {
    await delay(500)
    const newRequest: LeaveRequest = {
      ...request,
      id: `req-${Date.now()}`,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    }
    
    if (typeof window !== 'undefined') {
      const requests = await leaveRequestsApi.getAll()
      requests.unshift(newRequest)
      localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests))
    }
    
    return newRequest
  },
  
  update: async (id: string, updates: Partial<LeaveRequest>): Promise<LeaveRequest> => {
    await delay(400)
    if (typeof window !== 'undefined') {
      const requests = await leaveRequestsApi.getAll()
      const index = requests.findIndex(r => r.id === id)
      if (index !== -1) {
        requests[index] = { ...requests[index], ...updates }
        localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests))
        return requests[index]
      }
    }
    throw new Error('Request not found')
  },
  
  approve: async (id: string, approverId: string, comments?: string): Promise<LeaveRequest> => {
    return leaveRequestsApi.update(id, {
      status: 'approved',
      approverId,
      reviewedAt: new Date().toISOString(),
      comments,
    })
  },
  
  reject: async (id: string, approverId: string, comments?: string): Promise<LeaveRequest> => {
    return leaveRequestsApi.update(id, {
      status: 'rejected',
      approverId,
      reviewedAt: new Date().toISOString(),
      comments,
    })
  },
  
  getByStatus: async (status: LeaveStatus): Promise<LeaveRequest[]> => {
    await delay(300)
    const requests = await leaveRequestsApi.getAll()
    return requests.filter(r => r.status === status)
  },
}

// Leave Balances API
export const leaveBalancesApi = {
  getByUserId: async (userId: string): Promise<LeaveBalance[]> => {
    await delay(300)
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEYS.BALANCES)
      const balances: LeaveBalance[] = stored ? JSON.parse(stored) : mockLeaveBalances
      return balances.filter(b => b.userId === userId)
    }
    return mockLeaveBalances.filter(b => b.userId === userId)
  },
  
  update: async (userId: string, leaveType: LeaveType, used: number): Promise<LeaveBalance> => {
    await delay(300)
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEYS.BALANCES)
      const balances: LeaveBalance[] = stored ? JSON.parse(stored) : mockLeaveBalances
      const index = balances.findIndex(b => b.userId === userId && b.leaveType === leaveType)
      if (index !== -1) {
        balances[index].used += used
        balances[index].remaining = balances[index].total - balances[index].used
        localStorage.setItem(STORAGE_KEYS.BALANCES, JSON.stringify(balances))
        return balances[index]
      }
    }
    throw new Error('Balance not found')
  },
}

// Policies API
export const policiesApi = {
  getAll: async (): Promise<LeavePolicy[]> => {
    await delay(300)
    return mockPolicies
  },
  
  getByType: async (leaveType: LeaveType): Promise<LeavePolicy | null> => {
    await delay(200)
    return mockPolicies.find(p => p.leaveType === leaveType) || null
  },
}

// Departments API
export const departmentsApi = {
  getAll: async (): Promise<Department[]> => {
    await delay(300)
    return mockDepartments
  },
  
  getById: async (id: string): Promise<Department | null> => {
    await delay(200)
    return mockDepartments.find(d => d.id === id) || null
  },
}

// Holidays API
export const holidaysApi = {
  getAll: async (): Promise<Holiday[]> => {
    await delay(300)
    return mockHolidays
  },
  
  getByYear: async (year: number): Promise<Holiday[]> => {
    await delay(300)
    return mockHolidays.filter(h => new Date(h.date).getFullYear() === year)
  },
}

// Conflict detection
export const checkConflicts = async (userId: string, startDate: string, endDate: string, excludeRequestId?: string): Promise<LeaveRequest[]> => {
  await delay(200)
  const requests = await leaveRequestsApi.getAll()
  const start = new Date(startDate)
  const end = new Date(endDate)
  
  return requests.filter(req => {
    if (req.userId !== userId) return false
    if (excludeRequestId && req.id === excludeRequestId) return false
    if (req.status === 'rejected') return false
    
    const reqStart = new Date(req.startDate)
    const reqEnd = new Date(req.endDate)
    
    return (start <= reqEnd && end >= reqStart)
  })
}

