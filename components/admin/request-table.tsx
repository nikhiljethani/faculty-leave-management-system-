'use client'

import { useQuery } from '@tanstack/react-query'
import { leaveRequestsApi, usersApi } from '@/_mocks/api'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDate, formatDateTime } from '@/lib/utils'
import { Eye } from 'lucide-react'
import { useState } from 'react'
import { RequestDetailsSheet } from '@/components/admin/request-details-sheet'

export function RequestTable() {
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const { data: requests, isLoading } = useQuery({
    queryKey: ['leaveRequests'],
    queryFn: () => leaveRequestsApi.getAll(),
  })

  const filteredRequests = requests?.filter(req => 
    statusFilter === 'all' || req.status === statusFilter
  ) || []

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>
      case 'pending':
        return <Badge variant="warning">Pending</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Faculty</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.map((request) => (
                <RequestRow
                  key={request.id}
                  request={request}
                  onView={() => setSelectedRequest(request.id)}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {selectedRequest && (
        <RequestDetailsSheet
          requestId={selectedRequest}
          open={!!selectedRequest}
          onOpenChange={(open) => !open && setSelectedRequest(null)}
        />
      )}
    </Card>
  )
}

function RequestRow({ request, onView }: { request: any; onView: () => void }) {
  const { data: requester } = useQuery({
    queryKey: ['user', request.userId],
    queryFn: () => usersApi.getById(request.userId),
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>
      case 'pending':
        return <Badge variant="warning">Pending</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <TableRow>
      <TableCell className="font-medium">{requester?.name || 'Unknown'}</TableCell>
      <TableCell>{request.leaveType}</TableCell>
      <TableCell>
        <div className="text-sm">
          <div>{formatDate(request.startDate)}</div>
          <div className="text-muted-foreground">to {formatDate(request.endDate)}</div>
        </div>
      </TableCell>
      <TableCell>{request.days}</TableCell>
      <TableCell>{getStatusBadge(request.status)}</TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {formatDateTime(request.submittedAt)}
      </TableCell>
      <TableCell>
        <Button variant="ghost" size="sm" onClick={onView}>
          <Eye className="h-4 w-4 mr-2" />
          View
        </Button>
      </TableCell>
    </TableRow>
  )
}

