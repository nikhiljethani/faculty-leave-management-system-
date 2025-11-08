'use client'

import { useQuery } from '@tanstack/react-query'
import { leaveRequestsApi, usersApi } from '@/_mocks/api'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { formatDate, formatDateTime } from '@/lib/utils'
import { Clock, CheckCircle2, XCircle } from 'lucide-react'

interface RequestDetailsSheetProps {
  requestId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RequestDetailsSheet({ requestId, open, onOpenChange }: RequestDetailsSheetProps) {
  const { data: request } = useQuery({
    queryKey: ['leaveRequest', requestId],
    queryFn: () => leaveRequestsApi.getById(requestId),
    enabled: !!requestId,
  })

  const { data: approver } = useQuery({
    queryKey: ['user', request?.approverId],
    queryFn: () => request?.approverId ? usersApi.getById(request.approverId!) : null,
    enabled: !!request?.approverId,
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
            Complete information about your leave request
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div className="grid gap-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground">Status</div>
              <div className="mt-1">{getStatusBadge()}</div>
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

            {request.partialDay && (
              <div>
                <div className="text-sm font-medium text-muted-foreground">Partial Day</div>
                <div className="mt-1">Yes</div>
              </div>
            )}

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

          {/* Timeline */}
          <div className="border-t pt-6">
            <div className="text-sm font-medium mb-4">Timeline</div>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <div className="h-full w-px bg-border mt-1" />
                </div>
                <div className="flex-1 pb-4">
                  <div className="font-medium">Request Submitted</div>
                  <div className="text-sm text-muted-foreground">{formatDateTime(request.submittedAt)}</div>
                </div>
              </div>

              {request.reviewedAt && (
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`h-2 w-2 rounded-full ${request.status === 'approved' ? 'bg-green-500' : 'bg-red-500'}`} />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">
                      {request.status === 'approved' ? 'Request Approved' : 'Request Rejected'}
                    </div>
                    <div className="text-sm text-muted-foreground">{formatDateTime(request.reviewedAt)}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

