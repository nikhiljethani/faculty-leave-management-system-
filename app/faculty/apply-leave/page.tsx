'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useAuth } from '@/contexts/auth-context'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { leaveRequestsApi, policiesApi, checkConflicts, leaveBalancesApi } from '@/_mocks/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format } from 'date-fns'
import { CalendarIcon, AlertCircle, Info } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { useState, useEffect } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { cn } from '@/lib/utils'

const leaveFormSchema = z.object({
  leaveType: z.enum(['CL', 'EL', 'ML', 'OD', 'SL', 'PL']),
  startDate: z.date(),
  endDate: z.date(),
  partialDay: z.boolean().optional(),
  reason: z.string().min(10, 'Reason must be at least 10 characters'),
  attachment: z.string().optional(),
})

type LeaveFormValues = z.infer<typeof leaveFormSchema>

export default function ApplyLeavePage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [conflicts, setConflicts] = useState<any[]>([])
  const [checkingConflicts, setCheckingConflicts] = useState(false)
  const [calculatedDays, setCalculatedDays] = useState<number>(0)

  const { data: policies } = useQuery({
    queryKey: ['policies'],
    queryFn: () => policiesApi.getAll(),
  })

  const { data: balances } = useQuery({
    queryKey: ['leaveBalances', user?.id],
    queryFn: () => leaveBalancesApi.getByUserId(user?.id || ''),
    enabled: !!user?.id,
  })

  const form = useForm<LeaveFormValues>({
    resolver: zodResolver(leaveFormSchema),
    defaultValues: {
      partialDay: false,
    },
  })

  const startDate = form.watch('startDate')
  const endDate = form.watch('endDate')
  const leaveType = form.watch('leaveType')

  // Calculate days when dates change
  useEffect(() => {
    if (startDate && endDate) {
      const days = Math.ceil(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      ) + 1
      setCalculatedDays(days)
    } else {
      setCalculatedDays(0)
    }
  }, [startDate, endDate])

  // Get balance for selected leave type
  const currentBalance = balances?.find(b => b.leaveType === leaveType)
  const hasEnoughBalance = currentBalance ? calculatedDays <= currentBalance.remaining : true

  const createMutation = useMutation({
    mutationFn: leaveRequestsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveRequests'] })
      toast({
        title: 'Leave request submitted',
        description: 'Your leave request has been submitted successfully.',
      })
      form.reset()
      setConflicts([])
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to submit leave request. Please try again.',
        variant: 'destructive',
      })
    },
  })

  const handleCheckConflicts = async () => {
    if (!startDate || !endDate || !user) return

    setCheckingConflicts(true)
    const conflictList = await checkConflicts(
      user.id,
      format(startDate, 'yyyy-MM-dd'),
      format(endDate, 'yyyy-MM-dd')
    )
    setConflicts(conflictList)
    setCheckingConflicts(false)
  }

  const onSubmit = async (data: LeaveFormValues) => {
    if (!user) return

    // Check balance
    if (currentBalance && calculatedDays > currentBalance.remaining) {
      toast({
        title: 'Insufficient balance',
        description: `You only have ${currentBalance.remaining} days remaining for ${data.leaveType}.`,
        variant: 'destructive',
      })
      return
    }

    // Check conflicts
    const conflictList = await checkConflicts(
      user.id,
      format(data.startDate, 'yyyy-MM-dd'),
      format(data.endDate, 'yyyy-MM-dd')
    )
    
    if (conflictList.length > 0) {
      toast({
        title: 'Conflicts detected',
        description: 'You have overlapping leave requests. Please review your dates.',
        variant: 'destructive',
      })
      return
    }

    const days = calculatedDays

    await createMutation.mutateAsync({
      userId: user.id,
      leaveType: data.leaveType,
      startDate: format(data.startDate, 'yyyy-MM-dd'),
      endDate: format(data.endDate, 'yyyy-MM-dd'),
      days,
      partialDay: data.partialDay,
      reason: data.reason,
      attachment: data.attachment,
    })
  }

  const selectedPolicy = policies?.find(p => p.leaveType === leaveType)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Apply for Leave</h1>
        <p className="text-muted-foreground mt-1">Submit a new leave request</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Leave Application Form</CardTitle>
              <CardDescription>Fill in the details to apply for leave</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label>Leave Type *</Label>
                  <Select
                    value={form.watch('leaveType')}
                    onValueChange={(value) => form.setValue('leaveType', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select leave type" />
                    </SelectTrigger>
                    <SelectContent>
                      {policies?.map((policy) => (
                        <SelectItem key={policy.id} value={policy.leaveType}>
                          {policy.name} ({policy.leaveType})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedPolicy && (
                    <p className="text-xs text-muted-foreground">
                      {selectedPolicy.description}
                    </p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !startDate && 'text-muted-foreground'
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {startDate ? format(startDate, 'PPP') : 'Pick a date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={startDate}
                          onSelect={(date) => {
                            form.setValue('startDate', date!)
                            if (endDate && date && date > endDate) {
                              form.setValue('endDate', date)
                            }
                          }}
                          disabled={(date) => date < new Date()}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>End Date *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !endDate && 'text-muted-foreground'
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {endDate ? format(endDate, 'PPP') : 'Pick a date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={endDate}
                          onSelect={(date) => form.setValue('endDate', date!)}
                          disabled={(date) => date < (startDate || new Date())}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {startDate && endDate && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleCheckConflicts}
                        disabled={checkingConflicts}
                      >
                        Check Conflicts
                      </Button>
                      {calculatedDays > 0 && (
                        <div className="text-sm text-muted-foreground">
                          Duration: <span className="font-semibold text-foreground">{calculatedDays} day{calculatedDays !== 1 ? 's' : ''}</span>
                        </div>
                      )}
                    </div>
                    {conflicts.length > 0 && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Conflicts Detected</AlertTitle>
                        <AlertDescription>
                          You have {conflicts.length} overlapping leave request(s)
                        </AlertDescription>
                      </Alert>
                    )}
                    {currentBalance && calculatedDays > 0 && (
                      <Alert variant={hasEnoughBalance ? 'default' : 'destructive'}>
                        <Info className="h-4 w-4" />
                        <AlertTitle>Leave Balance</AlertTitle>
                        <AlertDescription>
                          {hasEnoughBalance 
                            ? `You have ${currentBalance.remaining} days remaining. This request will use ${calculatedDays} day${calculatedDays !== 1 ? 's' : ''}.`
                            : `Insufficient balance! You only have ${currentBalance.remaining} days remaining, but need ${calculatedDays} days.`
                          }
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Reason *</Label>
                  <Textarea
                    placeholder="Please provide a detailed reason for your leave request..."
                    {...form.register('reason')}
                    rows={4}
                  />
                  {form.formState.errors.reason && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.reason.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="partialDay"
                    {...form.register('partialDay')}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="partialDay" className="font-normal">
                    Partial day leave
                  </Label>
                </div>

                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Submitting...' : 'Submit Leave Request'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {selectedPolicy && (
            <Card>
              <CardHeader>
                <CardTitle>Policy Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <div className="text-sm text-muted-foreground">Maximum Days</div>
                  <div className="font-semibold">{selectedPolicy.maxDays} days</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Carry Forward</div>
                  <div className="font-semibold">{selectedPolicy.carryForward ? 'Yes' : 'No'}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Requires Approval</div>
                  <div className="font-semibold">{selectedPolicy.requiresApproval ? 'Yes' : 'No'}</div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {currentBalance && (
            <Card>
              <CardHeader>
                <CardTitle>Your Balance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <div className="text-sm text-muted-foreground">Available</div>
                  <div className="font-semibold text-lg">{currentBalance.remaining} days</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Used</div>
                  <div className="font-semibold">{currentBalance.used} / {currentBalance.total} days</div>
                </div>
                {calculatedDays > 0 && (
                  <div className="pt-2 border-t">
                    <div className="text-sm text-muted-foreground">After this request</div>
                    <div className={cn(
                      "font-semibold",
                      hasEnoughBalance ? "text-green-600" : "text-red-600"
                    )}>
                      {hasEnoughBalance 
                        ? `${currentBalance.remaining - calculatedDays} days remaining`
                        : 'Insufficient balance'
                      }
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

