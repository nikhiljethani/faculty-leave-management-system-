'use client'

import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/contexts/auth-context'
import { leaveRequestsApi } from '@/_mocks/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FullCalendar } from '@/components/faculty/full-calendar'
import { Badge } from '@/components/ui/badge'

export default function FacultyCalendarPage() {
  const { user } = useAuth()
  const userId = user?.id || ''

  const { data: requests } = useQuery({
    queryKey: ['leaveRequests', userId],
    queryFn: () => leaveRequestsApi.getByUserId(userId),
  })

  const leaveTypeColors: Record<string, string> = {
    CL: '#3b82f6',
    EL: '#10b981',
    ML: '#f59e0b',
    OD: '#8b5cf6',
    SL: '#ef4444',
    PL: '#ec4899',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leave Calendar</h1>
        <p className="text-muted-foreground mt-1">View your leave schedule</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Calendar View</CardTitle>
          <CardDescription>Your approved and pending leave requests</CardDescription>
        </CardHeader>
        <CardContent>
          <FullCalendar requests={requests || []} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {Object.entries(leaveTypeColors).map(([type, color]) => (
              <div key={type} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: color }}
                />
                <span className="text-sm">{type}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

