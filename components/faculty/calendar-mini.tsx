'use client'

import { useQuery } from '@tanstack/react-query'
import { leaveRequestsApi } from '@/_mocks/api'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth } from 'date-fns'
import { cn } from '@/lib/utils'

interface FacultyCalendarProps {
  userId: string
}

export function FacultyCalendar({ userId }: FacultyCalendarProps) {
  const { data: requests } = useQuery({
    queryKey: ['leaveRequests', userId],
    queryFn: () => leaveRequestsApi.getByUserId(userId),
  })

  const today = new Date()
  const monthStart = startOfMonth(today)
  const monthEnd = endOfMonth(today)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const getLeaveForDate = (date: Date) => {
    return requests?.filter(req => {
      const start = new Date(req.startDate)
      const end = new Date(req.endDate)
      return date >= start && date <= end && req.status === 'approved'
    }) || []
  }

  return (
    <div className="space-y-4">
      <div className="text-center font-semibold">{format(today, 'MMMM yyyy')}</div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="font-medium text-muted-foreground py-2">
            {day}
          </div>
        ))}
        {days.map((day) => {
          const leaves = getLeaveForDate(day)
          const isToday = isSameDay(day, today)
          const isCurrentMonth = isSameMonth(day, today)

          return (
            <div
              key={day.toISOString()}
              className={cn(
                'aspect-square flex items-center justify-center rounded-md text-sm',
                !isCurrentMonth && 'text-muted-foreground opacity-50',
                isToday && 'bg-primary text-primary-foreground font-semibold',
                leaves.length > 0 && !isToday && 'bg-primary/10',
                'relative'
              )}
            >
              {format(day, 'd')}
              {leaves.length > 0 && (
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

