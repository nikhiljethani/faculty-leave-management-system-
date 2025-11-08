'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Calendar, CheckCircle2, Clock, FileText, BarChart3, Bell, Users, TrendingUp, Shield, Zap, Globe, ArrowRight, Sparkles, Star } from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Reusable animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0 }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

// Animated component wrapper
function AnimatedSection({ children, className = "", id }: { children: React.ReactNode, className?: string, id?: string }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={staggerContainer}
      className={className}
      id={id}
    >
      {children}
    </motion.section>
  )
}

// Animated card component
function AnimatedCard({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) {
  return (
    <motion.div
      variants={fadeInUp}
      transition={{ duration: 0.6, delay }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="h-full"
    >
      {children}
    </motion.div>
  )
}

export default function LandingPage() {
  // Smooth scrolling with Lenis
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true
    })
    function raf(time: number) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    const id = requestAnimationFrame(raf)
    return () => cancelAnimationFrame(id)
  }, [])

  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  })
  const y = useTransform(scrollYProgress, [0, 1], [0, -50])
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0])

  // GSAP ScrollTrigger pin and heading scrub
  useEffect(() => {
    if (typeof window === 'undefined') return
    if ((gsap as any).registered || false) {
      // no-op
    } else {
      gsap.registerPlugin(ScrollTrigger)
      ;(gsap as any).registered = true
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#features',
          start: 'top bottom',
          end: '+=400',
          scrub: 0.8,
        }
      })
      tl.from('#features h2', { y: 80, opacity: 0 })
        .from('#features p', { y: 60, opacity: 0 }, '-=0.2')
    })

    return () => ctx.revert()
  }, [])

  // Simple custom cursor ring follow
  useEffect(() => {
    const ring = document.getElementById('cursor-ring')
    if (!ring) return
    const onMove = (e: MouseEvent) => {
      ring.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
      {/* Navigation */}
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60 shadow-sm"
      >
        <div className="container flex h-16 items-center justify-between">
          <motion.div 
            className="flex items-center gap-3"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Image src="/images/flms-icon.png" alt="FLMS" width={32} height={32} className="h-8 w-8 rounded-md" />
            <span className="text-xl font-bold text-neon">FLMS</span>
          </motion.div>
          <div className="hidden md:flex items-center gap-6">
            {['Features', 'How it Works', 'Pricing', 'FAQ'].map((item, i) => (
              <motion.a
                key={item}
                href={`#${item.toLowerCase().replace(' ', '-')}`}
                className="text-sm font-medium hover:text-primary transition-colors relative group"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 + 0.3 }}
              >
                {item}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
              </motion.a>
            ))}
            <Link href="/auth/login">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button variant="ghost">Login</Button>
              </motion.div>
            </Link>
            <Link href="/auth/login">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="bg-gradient-to-r from-primary to-primary/80">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/auth/login" className="md:hidden">
              <Button size="sm">Login</Button>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative overflow-hidden">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
          }}
          style={{
            backgroundImage: "radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(147, 51, 234, 0.1) 0%, transparent 50%)",
            backgroundSize: "200% 200%",
          }}
        />

        <div className="container relative py-20 md:py-32">
          {/* Vertical neon wordmark behind content (Obys-like) */}
          <motion.div
            className="pointer-events-none absolute inset-0 hidden lg:flex justify-end pr-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.12 }}
            transition={{ duration: 1.2 }}
          >
            <motion.div
              className="vertical-rl font-black leading-none text-neon select-none"
              style={{ fontSize: '15rem' }}
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            >
              FLMS
            </motion.div>
          </motion.div>

          <div className="grid gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors">
                  <Sparkles className="mr-2 h-3 w-3" />
                  Trusted by 500+ Institutions
                </Badge>
              </motion.div>
              
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
              >
                Faculty Leave,
                <br />
                <span className="bg-gradient-to-r from-primary via-primary/80 to-primary bg-clip-text text-transparent">
                  Streamlined
                </span>
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="text-xl text-muted-foreground mb-8 max-w-xl leading-relaxed"
              >
                Simplify leave management for your institution. From application to approval, 
                manage everything in one beautiful, intuitive platform.
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Link href="/auth/login">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-primary to-primary/80 text-lg px-8">
                      Get Started
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </motion.div>
                </Link>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8 border-2">
                    Watch Demo
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Marquee (Obys-like) */}
      <section className="py-6 border-y bg-background/60 backdrop-blur">
        <div className="overflow-hidden">
          <div className="marquee text-center text-muted-foreground uppercase tracking-[0.2em] text-xs md:text-sm">
            <span>Faculty leave • Analytics • Approvals • Calendars • Policies • </span>
            <span>Faculty leave • Analytics • Approvals • Calendars • Policies • </span>
          </div>
        </div>
      </section>

      {/* Social Proof + Compact capability chips to remove empty space */}
      <AnimatedSection className="border-b py-10 bg-background">
        <div className="container">
          <motion.p
            variants={fadeInUp}
            className="text-sm text-muted-foreground text-center mb-6"
          >
            Trusted by leading institutions worldwide
          </motion.p>
          <motion.div
            variants={staggerContainer}
            className="flex flex-wrap justify-center items-center gap-8 md:gap-12 mb-8"
          >
            {['Harvard University', 'MIT', 'Stanford', 'Oxford'].map((name) => (
              <motion.div
                key={name}
                variants={fadeInUp}
                whileHover={{ scale: 1.05, y: -2 }}
                className="text-lg font-semibold opacity-60 hover:opacity-100 transition-opacity cursor-default"
              >
                {name}
              </motion.div>
            ))}
          </motion.div>

          {/* Capability chips (fills the empty area) */}
          <motion.div
            variants={staggerContainer}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4"
          >
            {[
              'Smart Conflict Detection',
              'Multi‑level Approvals',
              'Policy Engine',
              'Real‑time Notifications',
              'Calendar Integrations',
              'Role‑based Access',
              'Analytics & Insights',
              'Audit Trail',
            ].map((chip, i) => (
              <motion.div
                key={chip}
                variants={fadeInUp}
                transition={{ delay: i * 0.05 }}
                className="rounded-full border border-primary/30 bg-gradient-to-r from-secondary/10 to-primary/10 px-4 py-2 text-center text-xs md:text-sm text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors"
              >
                {chip}
              </motion.div>
            ))}
          </motion.div>

          {/* Neon gradient divider */}
          <div className="mt-10 h-px w-full bg-gradient-to-r from-secondary via-primary to-secondary opacity-40" />
        </div>
      </AnimatedSection>

      {/* Features */}
      <AnimatedSection id="features" className="container py-20 md:py-32">
        <motion.div
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent"
          >
            Everything you need
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto"
          >
            Powerful features to manage leave efficiently and effortlessly
          </motion.p>
        </motion.div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {[
            { icon: FileText, title: 'Apply Leave', desc: 'Quick and easy leave application with smart conflict detection', color: 'from-blue-500 to-cyan-500' },
            { icon: CheckCircle2, title: 'Approvals', desc: 'Streamlined approval workflow with notifications and reminders', color: 'from-green-500 to-emerald-500' },
            { icon: Calendar, title: 'Calendar', desc: 'Visual calendar view with color-coded leave types and statuses', color: 'from-purple-500 to-pink-500' },
            { icon: BarChart3, title: 'Analytics', desc: 'Comprehensive reports and insights on leave patterns', color: 'from-orange-500 to-red-500' },
            { icon: Bell, title: 'Notifications', desc: 'Real-time updates on leave status and approvals', color: 'from-yellow-500 to-amber-500' },
            { icon: Shield, title: 'Policy View', desc: 'Clear visibility into leave policies and balances', color: 'from-indigo-500 to-blue-500' },
          ].map((feature, i) => (
            <AnimatedCard key={feature.title} delay={i * 0.1}>
              <Card className="h-full hover:shadow-2xl transition-all duration-300 border-2 hover:border-primary/50 group relative overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                <CardHeader>
                  <motion.div
                    whileHover={{ rotate: 360, scale: 1.1 }}
                    transition={{ duration: 0.5 }}
                    className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${feature.color} bg-opacity-10 mb-4`}
                  >
                    <feature.icon className={`h-8 w-8 bg-gradient-to-br ${feature.color} bg-clip-text text-transparent`} />
                  </motion.div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.desc}
                  </CardDescription>
                </CardContent>
              </Card>
            </AnimatedCard>
          ))}
        </div>
      </AnimatedSection>

      {/* How it Works */}
      <AnimatedSection id="how-it-works" className="container py-20 md:py-32">
        <div className="bg-gradient-to-br from-muted/50 via-muted/30 to-muted/50 rounded-3xl p-8 md:p-12 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          
          <motion.div
            variants={fadeInUp}
            className="text-center mb-16 relative z-10"
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              How it Works
            </h2>
            <p className="text-muted-foreground text-lg md:text-xl">
              Get started in three simple steps
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8 md:gap-12 relative z-10">
            {[
              { step: '1', title: 'Apply', desc: 'Faculty members submit leave requests with all necessary details', icon: FileText },
              { step: '2', title: 'Review', desc: 'Administrators review requests with full context and history', icon: CheckCircle2 },
              { step: '3', title: 'Approve', desc: 'One-click approval with automatic balance updates and notifications', icon: Zap },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                variants={fadeInUp}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.6 }}
                className="text-center group"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-3xl font-bold mb-6 shadow-lg relative"
                >
                  {item.step}
                  <motion.div
                    className="absolute inset-0 rounded-2xl bg-primary opacity-0 group-hover:opacity-20 blur-xl"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </motion.div>
                <h3 className="text-2xl font-semibold mb-3 group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* Metrics */}
      <AnimatedSection className="container py-20 md:py-32">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: TrendingUp, value: '70%', label: 'Faster Approvals', color: 'text-green-500' },
            { icon: Users, value: '500+', label: 'Institutions', color: 'text-blue-500' },
            { icon: Zap, value: '99.9%', label: 'Uptime', color: 'text-yellow-500' },
            { icon: Globe, value: '50K+', label: 'Users', color: 'text-purple-500' },
          ].map((metric, i) => (
            <motion.div
              key={metric.label}
              variants={fadeInUp}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ y: -10, scale: 1.05 }}
            >
              <Card className="text-center border-2 hover:border-primary/50 transition-all duration-300 h-full">
                <CardContent className="pt-6">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <metric.icon className={`h-10 w-10 ${metric.color} mx-auto mb-4`} />
                  </motion.div>
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 + 0.2, type: "spring", stiffness: 200 }}
                    className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent"
                  >
                    {metric.value}
                  </motion.div>
                  <div className="text-sm text-muted-foreground font-medium">
                    {metric.label}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </AnimatedSection>

      {/* Pricing */}
      <AnimatedSection id="pricing" className="container py-20 md:py-32">
        <motion.div
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Simple Pricing
          </h2>
          <p className="text-muted-foreground text-lg md:text-xl">
            Choose the plan that fits your institution
          </p>
        </motion.div>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            { name: 'Starter', price: '$99', features: ['Up to 50 users', 'Basic features', 'Email support'], popular: false },
            { name: 'Professional', price: '$299', features: ['Up to 200 users', 'All features', 'Priority support', 'Custom integrations'], popular: true },
            { name: 'Enterprise', price: 'Custom', features: ['Unlimited users', 'All features', 'Dedicated support', 'Custom development'], popular: false },
          ].map((plan, i) => (
            <motion.div
              key={plan.name}
              variants={fadeInUp}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              whileHover={{ y: -10, scale: 1.02 }}
            >
              <Card className={`h-full relative overflow-hidden transition-all duration-300 ${
                plan.popular 
                  ? 'border-2 border-primary shadow-2xl scale-105 md:scale-110' 
                  : 'border-2 hover:border-primary/50'
              }`}>
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-4 py-1 text-sm font-semibold rounded-bl-lg">
                    Popular
                  </div>
                )}
                <CardHeader className="pt-8">
                  <CardTitle className="text-2xl mb-2">{plan.name}</CardTitle>
                  <div className="text-4xl font-bold mb-1">
                    {plan.price}
                    {plan.price !== 'Custom' && (
                      <span className="text-sm font-normal text-muted-foreground">/mo</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${plan.popular ? 'bg-gradient-to-r from-primary to-primary/80' : ''}`}
                    variant={plan.popular ? 'default' : 'outline'}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </AnimatedSection>

      {/* Testimonials */}
      <AnimatedSection className="container py-20 md:py-32">
        <motion.div
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            What Our Users Say
          </h2>
        </motion.div>
        
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {[
            { name: 'Dr. Jane Smith', role: 'HR Director', text: 'FLMS has transformed how we manage leave. The interface is intuitive and approvals are lightning fast.', rating: 5 },
            { name: 'Prof. John Doe', role: 'Department Head', text: 'The calendar view and conflict detection save us hours every week. Highly recommended!', rating: 5 },
            { name: 'Sarah Johnson', role: 'Administrator', text: 'Best leave management system we\'ve used. The reporting features are excellent.', rating: 5 },
          ].map((testimonial, i) => (
            <motion.div
              key={testimonial.name}
              variants={fadeInUp}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              whileHover={{ y: -5, scale: 1.02 }}
            >
              <Card className="h-full border-2 hover:border-primary/50 transition-all duration-300">
                <CardContent className="pt-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="mb-6 italic text-muted-foreground leading-relaxed">
                    {testimonial.text}
                  </p>
                  <div>
                    <div className="font-semibold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </AnimatedSection>

      {/* FAQ */}
      <AnimatedSection id="faq" className="container py-20 md:py-32">
        <motion.div
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Frequently Asked Questions
          </h2>
        </motion.div>
        
        <motion.div
          variants={fadeInUp}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="w-full">
            {[
              { q: 'How do I get started?', a: 'Simply sign up for an account, choose your plan, and invite your team members. Setup takes less than 10 minutes.' },
              { q: 'Can I customize leave policies?', a: 'Yes, you can configure leave types, limits, and approval workflows to match your institution\'s policies.' },
              { q: 'Is my data secure?', a: 'Absolutely. We use enterprise-grade security with encryption at rest and in transit. Your data is backed up daily.' },
              { q: 'Do you offer integrations?', a: 'Yes, we offer integrations with popular HR systems, calendar applications, and email providers.' },
              { q: 'What kind of support do you provide?', a: 'We offer email support for all plans, with priority support and dedicated account managers for higher tiers.' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <AccordionItem value={`item-${i}`} className="border-2 rounded-lg mb-2 px-4 hover:border-primary/50 transition-colors">
                  <AccordionTrigger className="text-left font-semibold hover:text-primary">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </motion.div>
      </AnimatedSection>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-12 mt-20">
        <div className="container">
          {/* Cursor ring element */}
          <div id="cursor-ring" className="cursor-ring hidden md:block" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-4 gap-8 mb-8"
          >
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold">FLMS</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Streamline faculty leave management for your institution.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">About</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms</a></li>
              </ul>
            </div>
          </motion.div>
          <div className="border-t pt-8 text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} FLMS. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
