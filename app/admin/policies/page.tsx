'use client'

import { useQuery } from '@tanstack/react-query'
import { policiesApi } from '@/_mocks/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, XCircle } from 'lucide-react'

export default function AdminPoliciesPage() {
  const { data: policies, isLoading } = useQuery({
    queryKey: ['policies'],
    queryFn: () => policiesApi.getAll(),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leave Policies</h1>
        <p className="text-muted-foreground mt-1">View institutional leave policies</p>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {policies?.map((policy) => (
            <Card key={policy.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{policy.name}</CardTitle>
                  <Badge>{policy.leaveType}</Badge>
                </div>
                <CardDescription>{policy.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Maximum Days</div>
                    <div className="text-2xl font-bold">{policy.maxDays}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Requires Approval</div>
                    <div className="flex items-center gap-2 mt-1">
                      {policy.requiresApproval ? (
                        <>
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                          <span className="text-sm">Yes</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-5 w-5 text-gray-400" />
                          <span className="text-sm">No</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Carry Forward</div>
                  <div className="flex items-center gap-2 mt-1">
                    {policy.carryForward ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        <span className="text-sm">Allowed</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-gray-400" />
                        <span className="text-sm">Not Allowed</span>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

