import { useEffect, type ReactNode } from 'react'
import { authApi } from '@/features/auth/api/auth-api'
import { useAuthStore } from '@/features/auth/store/auth-store'
import { setUnauthorizedHandler } from '@/services/api/client'

const SESSION_BOOTSTRAP_TIMEOUT_MS = 8_000

export function AuthBootstrap({ children }: { children: ReactNode }) {
  useEffect(() => {
    setUnauthorizedHandler(() => {
      useAuthStore.getState().clearSession()
    })
  }, [])

  useEffect(() => {
    let cancelled = false
    const { setStatus, setSession, clearSession } = useAuthStore.getState()
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), SESSION_BOOTSTRAP_TIMEOUT_MS)

    async function bootstrap() {
      setStatus('loading')
      try {
        const session = await authApi.getSession(controller.signal)
        if (cancelled) return
        setSession(session)
      } catch {
        if (cancelled) return
        clearSession()
      } finally {
        window.clearTimeout(timeout)
      }
    }

    void bootstrap()
    return () => {
      cancelled = true
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [])

  return children
}
