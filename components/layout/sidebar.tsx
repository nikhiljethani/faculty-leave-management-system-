'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Calendar, LayoutDashboard, FileText, CalendarDays, User, Users, Shield, BarChart3, Settings, X, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

const facultyNavItems = [
  { href: '/faculty/overview', label: 'Overview', icon: LayoutDashboard },
  { href: '/faculty/apply-leave', label: 'Apply Leave', icon: FileText },
  { href: '/faculty/my-requests', label: 'My Requests', icon: Calendar },
  { href: '/faculty/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/faculty/profile', label: 'Profile', icon: User },
]

const adminNavItems = [
  { href: '/admin/overview', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/requests', label: 'Requests', icon: FileText },
  { href: '/admin/faculty', label: 'Faculty', icon: Users },
  { href: '/admin/policies', label: 'Policies', icon: Shield },
  { href: '/admin/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user } = useAuth()
  const { sidebarOpen, setSidebarOpen } = useAppStore()
  const navItems = user?.role === 'admin' ? adminNavItems : facultyNavItems

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: sidebarOpen ? 0 : -256,
        }}
        className={cn(
          'fixed left-0 top-0 z-50 h-screen w-64 border-r bg-card transition-transform duration-300 lg:translate-x-0',
          !sidebarOpen && 'lg:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex h-16 items-center justify-between border-b px-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">FLMS</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      variant={isActive ? 'secondary' : 'ghost'}
                      className={cn(
                        'w-full justify-start gap-3',
                        isActive && 'bg-primary/10 text-primary'
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.label}
                    </Button>
                  </motion.div>
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="border-t p-4">
            <div className="text-sm text-muted-foreground">
              <div className="font-medium text-foreground">{user?.name}</div>
              <div className="text-xs">{user?.role === 'admin' ? 'Administrator' : 'Faculty'}</div>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  )
}

