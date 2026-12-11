import { Activity, Database, HardDrive, RefreshCw, Server } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useSystemHealth } from '../hooks/use-admin'

const SERVICE_ICONS: Record<string, typeof Server> = {
  api: Server,
  database: Database,
  storage: HardDrive,
}

export function SystemHealthPage() {
  const query = useSystemHealth()

  if (query.isLoading) return <LoadingSkeleton rows={8} />
  if (query.isError || !query.data) {
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  }

  const data = query.data
  const healthyCount = data.services.filter((s) => s.status === 'up').length

  return (
    <div className="space-y-6">
      <PageHeader
        title="System health"
        description="Live availability and latency for core platform services."
        actions={
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            <RefreshCw className={cn('size-4', query.isFetching && 'animate-spin')} />
            Refresh
          </Button>
        }
      />

      <section className="relative overflow-hidden rounded-2xl border border-navy/10 bg-navy text-white shadow-[0_18px_40px_rgba(10,25,41,0.18)]">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background:
              'radial-gradient(ellipse 50% 70% at 10% 0%, rgba(10,143,130,0.32), transparent 55%)',
          }}
        />
        <div className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-3">
            <div className="rounded-2xl bg-teal p-3 text-white">
              <Activity className="size-5" aria-hidden />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
                Platform status
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-semibold capitalize tracking-tight">
                  {data.status}
                </h2>
                <StatusBadge status={data.status} />
              </div>
              <p className="mt-1 text-sm text-white/70">
                Checked {formatDateTime(data.checkedAt)} · Version {data.version}
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-white/55">
              Services up
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-white">
              {healthyCount}
              <span className="text-base font-medium text-white/60"> / {data.services.length}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.services.map((service) => {
          const Icon = SERVICE_ICONS[service.name] ?? Server
          const tone =
            service.status === 'up'
              ? 'border-success/25 bg-success/10 text-success'
              : service.status === 'degraded'
                ? 'border-warning/30 bg-warning/10 text-warning'
                : 'border-danger/25 bg-danger/10 text-danger'

          return (
            <Card key={service.name} className="overflow-hidden">
              <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 border-b border-border/80 bg-muted/40 pb-4">
                <div className="flex items-start gap-3">
                  <div className={cn('rounded-xl border p-2', tone)}>
                    <Icon className="size-4" aria-hidden />
                  </div>
                  <div>
                    <CardTitle className="text-base capitalize">{service.name}</CardTitle>
                    <p className="mt-1 text-xs text-text-secondary">Service dependency</p>
                  </div>
                </div>
                <StatusBadge status={service.status} />
              </CardHeader>
              <CardContent className="p-4 sm:p-5">
                <div className="rounded-xl border border-border/80 bg-app-bg/70 px-3 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
                    Latency
                  </p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-navy">
                    {service.latencyMs != null ? `${service.latencyMs} ms` : '—'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

export default SystemHealthPage
