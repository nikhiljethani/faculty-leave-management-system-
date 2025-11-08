'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { leaveRequestsApi, usersApi } from '@/_mocks/api'
import { useAuth } from '@/contexts/auth-context'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, formatDateTime } from '@/lib/utils'
import { Clock, CheckCircle2, XCircle } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useState } from 'react'

interface RequestDetailsSheetProps {
  requestId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RequestDetailsSheet({ requestId, open, onOpenChange }: RequestDetailsSheetProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [comments, setComments] = useState('')

  const { data: request } = useQuery({
    queryKey: ['leaveRequest', requestId],
    queryFn: () => leaveRequestsApi.getById(requestId),
    enabled: !!requestId,
  })

  const { data: requester } = useQuery({
    queryKey: ['user', request?.userId],
    queryFn: () => request?.userId ? usersApi.getById(request.userId) : null,
    enabled: !!request?.userId,
  })

  const { data: approver } = useQuery({
    queryKey: ['user', request?.approverId],
    queryFn: () => request?.approverId ? usersApi.getById(request.approverId!) : null,
    enabled: !!request?.approverId,
  })

  const approveMutation = useMutation({
    mutationFn: () => leaveRequestsApi.approve(requestId, user?.id || '', comments),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveRequests'] })
      toast({
        title: 'Request approved',
        description: 'The leave request has been approved.',
      })
      onOpenChange(false)
    },
  })

  const rejectMutation = useMutation({
    mutationFn: () => leaveRequestsApi.reject(requestId, user?.id || '', comments),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveRequests'] })
      toast({
        title: 'Request rejected',
        description: 'The leave request has been rejected.',
      })
      onOpenChange(false)
    },
  })

  if (!request) return null

  const getStatusIcon = () => {
    switch (request.status) {
      case 'approved':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />
    }
  }

  const getStatusBadge = () => {
    switch (request.status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>
      case 'pending':
        return <Badge variant="warning">Pending</Badge>
      default:
        return <Badge>{request.status}</Badge>
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {getStatusIcon()}
            Leave Request Details
          </SheetTitle>
          <SheetDescription>
            Review and take action on this leave request
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div className="grid gap-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground">Status</div>
              <div className="mt-1">{getStatusBadge()}</div>
            </div>

            <div>
              <div className="text-sm font-medium text-muted-foreground">Faculty Member</div>
              <div className="mt-1 text-lg font-semibold">{requester?.name || 'Unknown'}</div>
              <div className="text-sm text-muted-foreground">{requester?.department}</div>
            </div>

            <div>
              <div className="text-sm font-medium text-muted-foreground">Leave Type</div>
              <div className="mt-1 text-lg font-semibold">{request.leaveType}</div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium text-muted-foreground">Start Date</div>
                <div className="mt-1 font-medium">{formatDate(request.startDate)}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">End Date</div>
                <div className="mt-1 font-medium">{formatDate(request.endDate)}</div>
              </div>
            </div>

            <div>
              <div className="text-sm font-medium text-muted-foreground">Duration</div>
              <div className="mt-1 font-medium">{request.days} day{request.days !== 1 ? 's' : ''}</div>
            </div>

            <div>
              <div className="text-sm font-medium text-muted-foreground">Reason</div>
              <div className="mt-1 p-3 bg-muted rounded-md">{request.reason}</div>
            </div>

            <div>
              <div className="text-sm font-medium text-muted-foreground">Submitted At</div>
              <div className="mt-1">{formatDateTime(request.submittedAt)}</div>
            </div>

            {request.reviewedAt && (
              <div>
                <div className="text-sm font-medium text-muted-foreground">Reviewed At</div>
                <div className="mt-1">{formatDateTime(request.reviewedAt)}</div>
              </div>
            )}

            {approver && (
              <div>
                <div className="text-sm font-medium text-muted-foreground">Approver</div>
                <div className="mt-1">{approver.name}</div>
              </div>
            )}

            {request.comments && (
              <div>
                <div className="text-sm font-medium text-muted-foreground">Comments</div>
                <div className="mt-1 p-3 bg-muted rounded-md">{request.comments}</div>
              </div>
            )}
          </div>

          {request.status === 'pending' && (
            <div className="border-t pt-6 space-y-4">
              <div className="space-y-2">
                <Label>Comments (Optional)</Label>
                <Textarea
                  placeholder="Add comments for your decision..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex gap-3">
                <Button
                  className="flex-1"
                  onClick={() => approveMutation.mutate()}
                  disabled={approveMutation.isPending}
                >
                  Approve Request
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => rejectMutation.mutate()}
                  disabled={rejectMutation.isPending}
                >
                  Reject Request
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

