'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { leaveRequestsApi, usersApi } from '@/_mocks/api'
import { useAuth } from '@/contexts/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDate } from '@/lib/utils'
import { RequestKanban } from '@/components/admin/request-kanban'
import { RequestTable } from '@/components/admin/request-table'
import { useState } from 'react'

export default function AdminRequestsPage() {
  const [view, setView] = useState<'kanban' | 'table'>('kanban')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leave Requests</h1>
        <p className="text-muted-foreground mt-1">Review and manage leave requests</p>
      </div>

      <Tabs value={view} onValueChange={(v) => setView(v as any)}>
        <TabsList>
          <TabsTrigger value="kanban">Kanban</TabsTrigger>
          <TabsTrigger value="table">Table</TabsTrigger>
        </TabsList>
        <TabsContent value="kanban" className="mt-6">
          <RequestKanban />
        </TabsContent>
        <TabsContent value="table" className="mt-6">
          <RequestTable />
        </TabsContent>
      </Tabs>
    </div>
  )
}

