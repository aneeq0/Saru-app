import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Command } from 'cmdk'
import { ArrowRight, CornerDownLeft, Search } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useShell } from '@/app/layouts/shell-context'
import { NAV_GROUPS } from '@/app/layouts/navigation'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { cn } from '@/lib/utils'

export function GlobalSearch() {
  const { searchOpen, setSearchOpen } = useShell()
  const { canViewModule, user } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const groups = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter(
          (item) => user?.role === 'owner' || canViewModule(item.module),
        ),
      })).filter((group) => group.items.length > 0),
    [canViewModule, user?.role],
  )

  const resultCount = useMemo(
    () => groups.reduce((sum, group) => sum + group.items.length, 0),
    [groups],
  )

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setSearchOpen])

  useEffect(() => {
    if (!searchOpen) setQuery('')
  }, [searchOpen])

  function go(path: string) {
    setSearchOpen(false)
    navigate(path)
  }

  return (
    <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
      <DialogContent
        hideCloseButton
        className={cn(
          'top-[12%] translate-y-0 gap-0 overflow-hidden border-navy/10 p-0 shadow-[0_28px_80px_rgba(10,25,41,0.28)] sm:max-w-2xl',
          'rounded-2xl bg-white/95 backdrop-blur-xl',
        )}
      >
        <DialogTitle className="sr-only">Global search</DialogTitle>
        <Command className="rounded-2xl bg-transparent" shouldFilter>
          <div className="relative border-b border-navy/8 bg-gradient-to-br from-navy/[0.03] via-transparent to-teal/[0.06]">
            <div className="flex items-center gap-3 px-4 py-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy text-white shadow-sm">
                <Search className="size-4" aria-hidden />
              </span>
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Search modules, pages, and workflows…"
                className="flex h-10 w-full bg-transparent font-display text-base font-medium text-navy outline-none placeholder:font-sans placeholder:font-normal placeholder:text-text-secondary/70"
              />
              <kbd className="hidden shrink-0 rounded-md border border-navy/15 bg-white px-2 py-1 text-[10px] font-semibold tracking-wide text-text-secondary shadow-sm sm:inline">
                ESC
              </kbd>
            </div>
          </div>

          <Command.List className="max-h-[min(28rem,58vh)] overflow-y-auto px-2 py-2">
            <Command.Empty className="px-4 py-12 text-center">
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-muted text-text-secondary">
                <Search className="size-5" aria-hidden />
              </div>
              <p className="text-sm font-semibold text-navy">No matching pages</p>
              <p className="mt-1 text-xs text-text-secondary">
                Try another keyword — module name, route, or workflow.
              </p>
            </Command.Empty>

            {groups.map((group) => (
              <Command.Group
                key={group.id}
                heading={group.label}
                className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-text-secondary"
              >
                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <Command.Item
                      key={item.path}
                      value={[item.title, item.path, group.label, ...(item.keywords ?? [])].join(
                        ' ',
                      )}
                      onSelect={() => go(item.path)}
                      className={cn(
                        'group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm outline-none',
                        'data-[selected=true]:bg-navy data-[selected=true]:text-white',
                        'aria-selected:bg-navy aria-selected:text-white',
                      )}
                    >
                      <span
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-xl border border-navy/10 bg-teal-soft text-teal transition',
                          'group-data-[selected=true]:border-white/20 group-data-[selected=true]:bg-white/15 group-data-[selected=true]:text-white',
                          'group-aria-selected:border-white/20 group-aria-selected:bg-white/15 group-aria-selected:text-white',
                        )}
                      >
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold tracking-tight">{item.title}</p>
                        <p
                          className={cn(
                            'truncate text-xs text-text-secondary',
                            'group-data-[selected=true]:text-white/65 group-aria-selected:text-white/65',
                          )}
                        >
                          {item.path}
                        </p>
                      </div>
                      <ArrowRight
                        className={cn(
                          'size-4 shrink-0 text-transparent transition',
                          'group-data-[selected=true]:text-white/80 group-aria-selected:text-white/80',
                        )}
                        aria-hidden
                      />
                    </Command.Item>
                  )
                })}
              </Command.Group>
            ))}
          </Command.List>

          <div className="flex items-center justify-between gap-3 border-t border-navy/8 bg-muted/40 px-4 py-2.5 text-[11px] text-text-secondary">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded border border-navy/15 bg-white px-1.5 py-0.5 font-semibold text-navy shadow-sm">
                  ↑↓
                </kbd>
                Navigate
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="inline-flex items-center gap-0.5 rounded border border-navy/15 bg-white px-1.5 py-0.5 font-semibold text-navy shadow-sm">
                  <CornerDownLeft className="size-3" aria-hidden />
                </kbd>
                Open
              </span>
            </div>
            <p className="tabular-nums">
              {resultCount} page{resultCount === 1 ? '' : 's'}
            </p>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
