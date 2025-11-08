'use client'

import { useEffect, useRef } from 'react'
import FullCalendarComponent from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { LeaveRequest } from '@/_mocks/data'

interface FullCalendarProps {
  requests: LeaveRequest[]
}

const leaveTypeColors: Record<string, string> = {
  CL: '#3b82f6',
  EL: '#10b981',
  ML: '#f59e0b',
  OD: '#8b5cf6',
  SL: '#ef4444',
  PL: '#ec4899',
}

const statusColors: Record<string, string> = {
  approved: '',
  pending: '#fbbf24',
  rejected: '#ef4444',
}

export function FullCalendar({ requests }: FullCalendarProps) {
  const calendarRef = useRef<FullCalendarComponent>(null)

  const events = requests
    .filter(req => req.status !== 'rejected')
    .map((req) => ({
      id: req.id,
      title: `${req.leaveType} - ${req.days} day${req.days !== 1 ? 's' : ''}`,
      start: req.startDate,
      end: new Date(new Date(req.endDate).getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      backgroundColor: req.status === 'pending' 
        ? statusColors.pending 
        : leaveTypeColors[req.leaveType] || '#6b7280',
      borderColor: req.status === 'pending' 
        ? statusColors.pending 
        : leaveTypeColors[req.leaveType] || '#6b7280',
      extendedProps: {
        status: req.status,
        reason: req.reason,
      },
    }))

  return (
    <div className="w-full">
      <FullCalendarComponent
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        events={events}
        height="auto"
        eventDisplay="block"
      />
    </div>
  )
}

