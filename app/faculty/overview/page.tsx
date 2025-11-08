'use client'

import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/contexts/auth-context'
import { leaveBalancesApi, leaveRequestsApi } from '@/_mocks/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FacultyCalendar } from '@/components/faculty/calendar-mini'

export default function FacultyOverviewPage() {
  const { user } = useAuth()
  const userId = user?.id || ''

  const { data: balances } = useQuery({
    queryKey: ['leaveBalances', userId],
    queryFn: () => leaveBalancesApi.getByUserId(userId),
  })

  const { data: requests } = useQuery({
    queryKey: ['leaveRequests', userId],
    queryFn: () => leaveRequestsApi.getByUserId(userId),
  })

  const pendingCount = requests?.filter(r => r.status === 'pending').length || 0
  const upcomingLeaves = requests
    ?.filter(r => r.status === 'approved' && new Date(r.startDate) >= new Date())
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 5) || []

  const recentActivity = requests?.slice(0, 5) || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {user?.name}</h1>
        <p className="text-muted-foreground mt-1">Here&apos;s your leave overview</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>

        {balances?.slice(0, 3).map((balance) => (
          <Card key={balance.leaveType}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{balance.leaveType} Balance</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{balance.remaining}</div>
              <p className="text-xs text-muted-foreground">
                {balance.used} of {balance.total} used
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Mini Calendar */}
        <Card>
          <CardHeader>
            <CardTitle>Leave Calendar</CardTitle>
            <CardDescription>Your upcoming leaves</CardDescription>
          </CardHeader>
          <CardContent>
            <FacultyCalendar userId={userId} />
            <Link href="/faculty/calendar" className="mt-4 block">
              <Button variant="outline" className="w-full">View Full Calendar</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Upcoming Leaves */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Leaves</CardTitle>
            <CardDescription>Your approved upcoming leaves</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingLeaves.length > 0 ? (
              <div className="space-y-4">
                {upcomingLeaves.map((leave) => (
                  <div key={leave.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                    <div>
                      <div className="font-medium">{leave.leaveType}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                      </div>
                    </div>
                    <Badge variant="success">{leave.days} days</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No upcoming leaves
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your recent leave requests</CardDescription>
        </CardHeader>
        <CardContent>
          {recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((request) => (
                <div key={request.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div className="flex items-center gap-4">
                    {request.status === 'approved' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                    {request.status === 'pending' && <Clock className="h-5 w-5 text-yellow-500" />}
                    {request.status === 'rejected' && <AlertCircle className="h-5 w-5 text-red-500" />}
                    <div>
                      <div className="font-medium">{request.leaveType} - {request.days} days</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(request.startDate)} - {formatDate(request.endDate)}
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant={
                      request.status === 'approved' ? 'success' :
                      request.status === 'rejected' ? 'destructive' : 'default'
                    }
                  >
                    {request.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No recent activity
            </div>
          )}
          <Link href="/faculty/my-requests" className="mt-4 block">
            <Button variant="outline" className="w-full">View All Requests</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}

