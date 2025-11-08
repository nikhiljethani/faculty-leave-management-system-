'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area } from 'recharts'
import type { LeaveRequest } from '@/_mocks/data'
import { format, subDays, startOfWeek } from 'date-fns'

interface AdminChartsProps {
  requests: LeaveRequest[]
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899']

export function AdminCharts({ requests }: AdminChartsProps) {
  // Requests by type
  const requestsByType = requests.reduce((acc, req) => {
    acc[req.leaveType] = (acc[req.leaveType] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const pieData = Object.entries(requestsByType).map(([name, value]) => ({
    name,
    value,
  }))

  // Weekly submissions
  const weeklyData = []
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i)
    const dayRequests = requests.filter(req => 
      format(new Date(req.submittedAt), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    ).length
    weeklyData.push({
      name: format(date, 'EEE'),
      submissions: dayRequests,
    })
  }

  // Approval times (mock data - in real app, calculate from submittedAt to reviewedAt)
  const approvalTimeData = [
    { range: '< 24h', count: 15 },
    { range: '24-48h', count: 8 },
    { range: '48-72h', count: 5 },
    { range: '> 72h', count: 2 },
  ]

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Requests by Type</CardTitle>
          <CardDescription>Distribution of leave requests</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Submissions</CardTitle>
          <CardDescription>Leave requests submitted this week</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="submissions" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Approval Times</CardTitle>
          <CardDescription>Time taken to approve requests</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={approvalTimeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

