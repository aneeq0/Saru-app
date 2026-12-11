import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Building2, Lock, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { getUserFacingErrorMessage } from '@/services/api/errors'
import { env } from '@/app/config/env'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
})

type LoginFormValues = z.infer<typeof loginSchema>

const DEMO_ACCOUNTS = [
  { email: 'owner@saru.demo', role: 'Owner (full access)' },
  { email: 'tender@saru.demo', role: 'Tender manager' },
  { email: 'procurement@saru.demo', role: 'Procurement officer' },
  { email: 'inventory@saru.demo', role: 'Inventory manager' },
  { email: 'accounts@saru.demo', role: 'Accounts officer' },
  { email: 'auditor@saru.demo', role: 'Auditor (read-only)' },
] as const

const DEMO_PASSWORD = 'Demo@1234'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isLoggingIn, isAuthenticated, status } = useAuth()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'
  const [demoBusyEmail, setDemoBusyEmail] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  })

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true })
    }
  }, [from, isAuthenticated, navigate])

  if (isAuthenticated) {
    return <Navigate to={from} replace />
  }

  if (status === 'idle' || status === 'loading') {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-app-bg p-8 text-sm text-text-secondary">
        Checking session…
      </div>
    )
  }

  async function onSubmit(values: LoginFormValues) {
    try {
      await login(values)
      toast.success('Welcome back')
      navigate(from, { replace: true })
    } catch (error) {
      toast.error(getUserFacingErrorMessage(error))
    }
  }

  function fillDemo(email: string) {
    setValue('email', email, { shouldValidate: true, shouldDirty: true, shouldTouch: true })
    setValue('password', DEMO_PASSWORD, { shouldValidate: true, shouldDirty: true, shouldTouch: true })
  }

  async function loginAsDemo(email: string) {
    fillDemo(email)
    setDemoBusyEmail(email)
    try {
      await login({ email, password: DEMO_PASSWORD, rememberMe: true })
      toast.success('Welcome back')
      navigate(from, { replace: true })
    } catch (error) {
      toast.error(getUserFacingErrorMessage(error))
    } finally {
      setDemoBusyEmail(null)
    }
  }

  const busy = isLoggingIn || demoBusyEmail != null

  return (
    <div className="fixed inset-0 grid min-h-0 lg:grid-cols-2">
      <div className="relative hidden min-h-0 flex-col justify-between overflow-hidden bg-sidebar p-10 text-white lg:flex">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-teal text-white shadow-sm">
              <Building2 className="size-5" aria-hidden />
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">{env.appName}</p>
              <p className="text-sm text-white/70">Admin Portal</p>
            </div>
          </div>
          <p className="mt-10 max-w-md text-sm leading-relaxed text-white/80">
            Medical supply, import operations, tender management, and inventory control — unified for
            Saru International teams.
          </p>
        </div>
        <p className="text-xs text-white/50">Secure cookie-based sessions · Role-based access</p>
      </div>

      <div className="flex h-full min-h-0 w-full flex-col items-center justify-center overflow-y-auto overscroll-contain bg-app-bg p-4 sm:p-8 lg:p-10">
        <div className="w-full max-w-md space-y-6 sm:space-y-8">
          <div className="space-y-1 lg:hidden">
            <h1 className="text-xl font-semibold text-navy sm:text-2xl">{env.appName}</h1>
            <p className="text-sm text-text-secondary">Admin Portal sign in</p>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-navy">Sign in</h2>
            <p className="text-sm text-text-secondary">Use your organization credentials</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-secondary" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  className="pl-9"
                  disabled={busy}
                  {...register('email')}
                />
              </div>
              {errors.email ? <p className="text-xs text-danger">{errors.email.message}</p> : null}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link to="/forgot-password" className="text-xs font-semibold text-teal-hover hover:text-teal hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-secondary" />
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  className="pl-9"
                  disabled={busy}
                  {...register('password')}
                />
              </div>
              {errors.password ? (
                <p className="text-xs text-danger">{errors.password.message}</p>
              ) : null}
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary">
              <input
                type="checkbox"
                className="size-4 rounded border-border text-teal focus:ring-teal"
                disabled={busy}
                {...register('rememberMe')}
              />
              Keep me signed in on this device
            </label>

            <Button type="submit" variant="teal" className="w-full" disabled={busy}>
              {isLoggingIn && !demoBusyEmail ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <Card className="border-dashed border-teal/40 bg-teal-soft">
            <CardContent className="space-y-3 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-hover">Demo accounts</p>
              <p className="text-xs text-text-secondary">
                Click an account to sign in instantly. Password:{' '}
                <span className="font-mono text-navy">{DEMO_PASSWORD}</span>
              </p>
              <ul className="space-y-1">
                {DEMO_ACCOUNTS.map((account) => (
                  <li key={account.email}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void loginAsDemo(account.email)}
                      className="w-full rounded-md px-2 py-1.5 text-left text-xs hover:bg-surface disabled:opacity-60"
                    >
                      <span className="font-medium text-navy">
                        {demoBusyEmail === account.email ? 'Signing in…' : account.email}
                      </span>
                      <span className="text-text-secondary"> — {account.role}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
