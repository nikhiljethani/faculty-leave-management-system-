'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { User, Shield, Calendar } from 'lucide-react'
import { motion } from 'framer-motion'
import { useToast } from '@/components/ui/use-toast'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const handleLogin = async (role: 'admin' | 'faculty') => {
    setLoading(true)
    try {
      await login(role)
      toast({
        title: 'Login successful',
        description: `Welcome! Redirecting to ${role} dashboard...`,
      })
      router.push('/dashboard')
    } catch (error) {
      toast({
        title: 'Login failed',
        description: 'Please try again',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/20 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border-2">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Calendar className="h-8 w-8 text-primary" />
            </div>
            <div>
              <CardTitle className="text-2xl">Welcome to FLMS</CardTitle>
              <CardDescription className="mt-2">
                Select your role to continue
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => handleLogin('faculty')}
              disabled={loading}
              className="w-full h-20 text-left justify-start gap-4"
              variant="outline"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-lg">Faculty</div>
                <div className="text-sm text-muted-foreground">Apply and manage your leave requests</div>
              </div>
            </Button>
            <Button
              onClick={() => handleLogin('admin')}
              disabled={loading}
              className="w-full h-20 text-left justify-start gap-4"
              variant="outline"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-lg">Administrator</div>
                <div className="text-sm text-muted-foreground">Review and approve leave requests</div>
              </div>
            </Button>
            <div className="text-center text-sm text-muted-foreground pt-4">
              This is a demo. Select any role to continue.
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

