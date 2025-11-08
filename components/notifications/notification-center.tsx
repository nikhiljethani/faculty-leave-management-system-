'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { leaveRequestsApi } from '@/_mocks/api'
import { useAuth } from '@/contexts/auth-context'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useEffect } from 'react'
import { formatDateTime } from '@/lib/utils'
import { Bell, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Notification {
  id: string
  type: 'approval' | 'rejection' | 'pending' | 'reminder'
  title: string
  message: string
  timestamp: string
  read: boolean
  requestId?: string
}

export function NotificationCenter({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])

  const { data: requests } = useQuery({
    queryKey: ['leaveRequests'],
    queryFn: () => leaveRequestsApi.getAll(),
    enabled: !!user,
  })

  // Generate notifications from requests
  useEffect(() => {
    if (!requests || !user) return

    const userRequests = requests.filter(r => r.userId === user.id)
    const newNotifications: Notification[] = []

    userRequests.forEach(req => {
      if (req.status === 'approved' && req.reviewedAt) {
        newNotifications.push({
          id: `notif-${req.id}-approved`,
          type: 'approval',
          title: 'Leave Request Approved',
          message: `Your ${req.leaveType} leave request from ${req.startDate} to ${req.endDate} has been approved.`,
          timestamp: req.reviewedAt,
          read: false,
          requestId: req.id,
        })
      } else if (req.status === 'rejected' && req.reviewedAt) {
        newNotifications.push({
          id: `notif-${req.id}-rejected`,
          type: 'rejection',
          title: 'Leave Request Rejected',
          message: `Your ${req.leaveType} leave request from ${req.startDate} to ${req.endDate} has been rejected.`,
          timestamp: req.reviewedAt,
          read: false,
          requestId: req.id,
        })
      }
    })

    setNotifications(newNotifications.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ))
  }, [requests, user])

  const unreadCount = notifications.filter(n => !n.read).length

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'approval':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case 'rejection':
        return <XCircle className="h-5 w-5 text-red-500" />
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />
      default:
        return <Bell className="h-5 w-5" />
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle>Notifications</SheetTitle>
              <SheetDescription>
                {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
              </SheetDescription>
            </div>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                Mark all as read
              </Button>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] mt-6">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No notifications</p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    'p-4 rounded-lg border cursor-pointer transition-colors',
                    notification.read 
                      ? 'bg-background' 
                      : 'bg-primary/5 border-primary/20'
                  )}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start gap-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-sm">{notification.title}</h4>
                        {!notification.read && (
                          <div className="h-2 w-2 rounded-full bg-primary" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(notification.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}

