'use client'

import { useQuery } from '@tanstack/react-query'
import { leaveRequestsApi, usersApi } from '@/_mocks/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, CheckCircle2, Users, TrendingUp, FileText, AlertCircle, Calendar } from 'lucide-react'
import { format, subDays } from 'date-fns'
import { AdminCharts } from '@/components/admin/charts'
import { departmentsApi } from '@/_mocks/api'

export default function AdminOverviewPage() {
  const { data: requests } = useQuery({
    queryKey: ['leaveRequests'],
    queryFn: () => leaveRequestsApi.getAll(),
  })

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.getAll(),
  })

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentsApi.getAll(),
  })

  const pendingCount = requests?.filter(r => r.status === 'pending').length || 0
  const approvedToday = requests?.filter(r => 
    r.status === 'approved' && 
    format(new Date(r.reviewedAt || ''), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
  ).length || 0

  const leavesToday = requests?.filter(r => {
    const today = format(new Date(), 'yyyy-MM-dd')
    return r.status === 'approved' && 
           r.startDate <= today && 
           r.endDate >= today
  }).length || 0

  const monthlyRate = requests 
    ? ((requests.filter(r => r.status === 'approved').length / requests.length) * 100).toFixed(1)
    : '0'

  // Additional metrics
  const totalRequests = requests?.length || 0
  const rejectedCount = requests?.filter(r => r.status === 'rejected').length || 0
  const requestsThisWeek = requests?.filter(r => {
    const weekAgo = subDays(new Date(), 7)
    return new Date(r.submittedAt) >= weekAgo
  }).length || 0
  
  const upcomingLeaves = requests?.filter(r => {
    const today = format(new Date(), 'yyyy-MM-dd')
    return r.status === 'approved' && r.startDate > today
  }).length || 0

  const facultyCount = users?.filter(u => u.role === 'faculty').length || 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Overview</h1>
        <p className="text-muted-foreground mt-1">Dashboard and key metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leaves Today</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leavesToday}</div>
            <p className="text-xs text-muted-foreground">Faculty on leave</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Today</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedToday}</div>
            <p className="text-xs text-muted-foreground">Requests approved</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{monthlyRate}%</div>
            <p className="text-xs text-muted-foreground">Monthly approval rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRequests}</div>
            <p className="text-xs text-muted-foreground">All time requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rejectedCount}</div>
            <p className="text-xs text-muted-foreground">Rejected requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{requestsThisWeek}</div>
            <p className="text-xs text-muted-foreground">New requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Leaves</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingLeaves}</div>
            <p className="text-xs text-muted-foreground">Future approved leaves</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Faculty Members</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{facultyCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Total faculty in system</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Departments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{departments?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Active departments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Average Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">2.5</div>
            <p className="text-xs text-muted-foreground mt-1">Days to approve</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <AdminCharts requests={requests || []} />
    </div>
  )
}

