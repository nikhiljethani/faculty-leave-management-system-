'use client'

import { useQuery } from '@tanstack/react-query'
import { leaveRequestsApi, usersApi, departmentsApi } from '@/_mocks/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format } from 'date-fns'
import { CalendarIcon, Download } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'

export default function AdminReportsPage() {
  const [startDate, setStartDate] = useState<Date>(new Date(new Date().getFullYear(), 0, 1))
  const [endDate, setEndDate] = useState<Date>(new Date())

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

  const filteredRequests = requests?.filter(req => {
    const reqDate = new Date(req.submittedAt)
    return reqDate >= startDate && reqDate <= endDate
  }) || []

  // Monthly trends
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = new Date(new Date().getFullYear(), i, 1)
    const monthRequests = filteredRequests.filter(req => {
      const reqDate = new Date(req.submittedAt)
      return reqDate.getMonth() === i && reqDate.getFullYear() === new Date().getFullYear()
    })
    return {
      month: format(month, 'MMM'),
      submitted: monthRequests.length,
      approved: monthRequests.filter(r => r.status === 'approved').length,
      rejected: monthRequests.filter(r => r.status === 'rejected').length,
    }
  })

  // Department breakdown
  const deptData = departments?.map(dept => {
    const deptUsers = users?.filter(u => u.department === dept.name) || []
    const deptUserIds = deptUsers.map(u => u.id)
    const deptRequests = filteredRequests.filter(r => deptUserIds.includes(r.userId))
    return {
      department: dept.name,
      requests: deptRequests.length,
      approved: deptRequests.filter(r => r.status === 'approved').length,
    }
  }) || []

  // Top leave types
  const leaveTypeData = filteredRequests.reduce((acc, req) => {
    acc[req.leaveType] = (acc[req.leaveType] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const topLeaveTypes = Object.entries(leaveTypeData)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  const handleExport = () => {
    // Mock CSV export
    const csv = [
      ['ID', 'Faculty', 'Type', 'Start Date', 'End Date', 'Days', 'Status', 'Submitted'],
      ...filteredRequests.map(req => {
        const user = users?.find(u => u.id === req.userId)
        return [
          req.id,
          user?.name || 'Unknown',
          req.leaveType,
          req.startDate,
          req.endDate,
          req.days.toString(),
          req.status,
          req.submittedAt,
        ]
      }),
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `leave-report-${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reports</h1>
          <p className="text-muted-foreground mt-1">Generate and export leave reports</p>
        </div>
        <Button onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Date Range</CardTitle>
          <CardDescription>Select the date range for the report</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !startDate && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, 'PPP') : 'Pick start date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(date) => date && setStartDate(date)}
                />
              </PopoverContent>
            </Popover>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !endDate && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, 'PPP') : 'Pick end date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={(date) => date && setEndDate(date)}
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Trends</CardTitle>
            <CardDescription>Leave requests by month</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="submitted" stroke="#3b82f6" name="Submitted" />
                <Line type="monotone" dataKey="approved" stroke="#10b981" name="Approved" />
                <Line type="monotone" dataKey="rejected" stroke="#ef4444" name="Rejected" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Department Breakdown</CardTitle>
            <CardDescription>Requests by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="requests" fill="#3b82f6" name="Total Requests" />
                <Bar dataKey="approved" fill="#10b981" name="Approved" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top Leave Types</CardTitle>
            <CardDescription>Most requested leave types</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topLeaveTypes}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

