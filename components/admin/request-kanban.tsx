'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { leaveRequestsApi, usersApi } from '@/_mocks/api'
import { useAuth } from '@/contexts/auth-context'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { RequestDetailsSheet } from '@/components/admin/request-details-sheet'
import { useState } from 'react'

export function RequestKanban() {
  const { user } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null)

  const { data: requests, isLoading } = useQuery({
    queryKey: ['leaveRequests'],
    queryFn: () => leaveRequestsApi.getAll(),
  })

  const approveMutation = useMutation({
    mutationFn: ({ id, comments }: { id: string; comments?: string }) =>
      leaveRequestsApi.approve(id, user?.id || '', comments),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveRequests'] })
      toast({
        title: 'Request approved',
        description: 'The leave request has been approved.',
      })
    },
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, comments }: { id: string; comments?: string }) =>
      leaveRequestsApi.reject(id, user?.id || '', comments),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveRequests'] })
      toast({
        title: 'Request rejected',
        description: 'The leave request has been rejected.',
      })
    },
  })

  const pending = requests?.filter(r => r.status === 'pending') || []
  const approved = requests?.filter(r => r.status === 'approved') || []
  const rejected = requests?.filter(r => r.status === 'rejected') || []

  const RequestCard = ({ request }: { request: any }) => {
    const { data: requester } = useQuery({
      queryKey: ['user', request.userId],
      queryFn: () => usersApi.getById(request.userId),
    })

    const hoursPending = Math.floor(
      (new Date().getTime() - new Date(request.submittedAt).getTime()) / (1000 * 60 * 60)
    )
    const isOverdue = hoursPending > 48

    return (
      <Card className="mb-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedRequest(request.id)}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="font-semibold">{requester?.name || 'Unknown'}</div>
              <div className="text-sm text-muted-foreground">{request.leaveType}</div>
            </div>
            {isOverdue && request.status === 'pending' && (
              <Badge variant="destructive" className="text-xs">Overdue</Badge>
            )}
          </div>
          <div className="text-sm mb-2">
            {formatDate(request.startDate)} - {formatDate(request.endDate)}
          </div>
          <div className="text-sm text-muted-foreground mb-3">
            {request.days} day{request.days !== 1 ? 's' : ''}
          </div>
          {request.status === 'pending' && (
            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1"
                onClick={(e) => {
                  e.stopPropagation()
                  approveMutation.mutate({ id: request.id })
                }}
                disabled={approveMutation.isPending}
              >
                Approve
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="flex-1"
                onClick={(e) => {
                  e.stopPropagation()
                  rejectMutation.mutate({ id: request.id })
                }}
                disabled={rejectMutation.isPending}
              >
                Reject
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5 text-yellow-500" />
          <h3 className="font-semibold">Pending ({pending.length})</h3>
        </div>
        <div className="space-y-4">
          {pending.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
          {pending.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">No pending requests</div>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="h-5 w-5 text-green-500" />
          <h3 className="font-semibold">Approved ({approved.length})</h3>
        </div>
        <div className="space-y-4">
          {approved.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
          {approved.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">No approved requests</div>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <XCircle className="h-5 w-5 text-red-500" />
          <h3 className="font-semibold">Rejected ({rejected.length})</h3>
        </div>
        <div className="space-y-4">
          {rejected.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
          {rejected.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">No rejected requests</div>
          )}
        </div>
      </div>

      {selectedRequest && (
        <RequestDetailsSheet
          requestId={selectedRequest}
          open={!!selectedRequest}
          onOpenChange={(open) => !open && setSelectedRequest(null)}
        />
      )}
    </div>
  )
}

