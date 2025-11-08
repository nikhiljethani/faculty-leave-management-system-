'use client'

import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/contexts/auth-context'
import { leaveBalancesApi, usersApi } from '@/_mocks/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Mail, Building2, Briefcase, User as UserIcon } from 'lucide-react'

export default function FacultyProfilePage() {
  const { user } = useAuth()
  const userId = user?.id || ''

  const { data: balances } = useQuery({
    queryKey: ['leaveBalances', userId],
    queryFn: () => leaveBalancesApi.getByUserId(userId),
  })

  const { data: manager } = useQuery({
    queryKey: ['user', user?.managerId],
    queryFn: () => user?.managerId ? usersApi.getById(user.managerId) : null,
    enabled: !!user?.managerId,
  })

  const initials = user?.name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground mt-1">Your profile information and leave balances</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={user?.avatar} alt={user?.name} />
                  <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-2xl font-bold">{user?.name}</h2>
                  <p className="text-muted-foreground">{user?.position}</p>
                </div>
                <Badge>{user?.role === 'admin' ? 'Administrator' : 'Faculty'}</Badge>
              </div>

              <div className="mt-6 space-y-4 pt-6 border-t">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-sm text-muted-foreground">Email</div>
                    <div className="font-medium">{user?.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-sm text-muted-foreground">Department</div>
                    <div className="font-medium">{user?.department}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Briefcase className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-sm text-muted-foreground">Position</div>
                    <div className="font-medium">{user?.position}</div>
                  </div>
                </div>
                {manager && (
                  <div className="flex items-center gap-3">
                    <UserIcon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="text-sm text-muted-foreground">Manager</div>
                      <div className="font-medium">{manager.name}</div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Leave Balances</CardTitle>
              <CardDescription>Your current leave balances by type</CardDescription>
            </CardHeader>
            <CardContent>
              {balances && balances.length > 0 ? (
                <div className="space-y-6">
                  {balances.map((balance) => {
                    const percentage = (balance.used / balance.total) * 100
                    return (
                      <div key={balance.leaveType} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{balance.leaveType}</div>
                            <div className="text-sm text-muted-foreground">
                              {balance.remaining} days remaining
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">
                              {balance.used} / {balance.total}
                            </div>
                            <div className="text-xs text-muted-foreground">days used</div>
                          </div>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No leave balances available
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

