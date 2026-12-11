import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'

interface ShellContextValue {
  sidebarCollapsed: boolean
  setSidebarCollapsed: (value: boolean) => void
  toggleSidebarCollapsed: () => void
  mobileNavOpen: boolean
  setMobileNavOpen: (value: boolean) => void
  toggleMobileNav: () => void
  searchOpen: boolean
  setSearchOpen: (value: boolean) => void
}

const ShellContext = createContext<ShellContextValue | null>(null)

/** Permanent sidebar from lg up; drawer below that. */
const COLLAPSE_MQ = '(max-width: 1279px)'

function getInitialCollapsed() {
  if (typeof window === 'undefined') return false
  return window.matchMedia(COLLAPSE_MQ).matches
}

export function ShellProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getInitialCollapsed)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [userOverride, setUserOverride] = useState(false)

  useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const mq = window.matchMedia(COLLAPSE_MQ)
    const onChange = (event: MediaQueryListEvent) => {
      setMobileNavOpen(false)
      if (!userOverride) {
        setSidebarCollapsed(event.matches)
      }
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [userOverride])

  useEffect(() => {
    if (!mobileNavOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileNavOpen])

  const value = useMemo<ShellContextValue>(
    () => ({
      sidebarCollapsed,
      setSidebarCollapsed: (next) => {
        setUserOverride(true)
        setSidebarCollapsed(next)
      },
      toggleSidebarCollapsed: () => {
        setUserOverride(true)
        setSidebarCollapsed((v) => !v)
      },
      mobileNavOpen,
      setMobileNavOpen,
      toggleMobileNav: () => setMobileNavOpen((v) => !v),
      searchOpen,
      setSearchOpen,
    }),
    [mobileNavOpen, searchOpen, sidebarCollapsed],
  )

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>
}

export function useShell() {
  const ctx = useContext(ShellContext)
  if (!ctx) throw new Error('useShell must be used within ShellProvider')
  return ctx
}
