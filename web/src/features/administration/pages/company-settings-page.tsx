import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  Globe2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useCompanySettings } from '../hooks/use-admin'

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function CompanySettingsPage() {
  const query = useCompanySettings()

  if (query.isLoading) return <LoadingSkeleton rows={8} />
  if (query.isError || !query.data) {
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} />
  }

  const data = query.data
  const fiscalMonth =
    data.fiscalYearStartMonth >= 1 && data.fiscalYearStartMonth <= 12
      ? MONTHS[data.fiscalYearStartMonth - 1]
      : '—'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company settings"
        description="Organization profile, tax identity, and fiscal defaults for the portal."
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
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            background:
              'radial-gradient(ellipse 55% 80% at 0% 0%, rgba(10,143,130,0.35), transparent 55%), radial-gradient(ellipse 40% 50% at 100% 100%, rgba(31,75,122,0.35), transparent 50%)',
          }}
        />
        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-teal text-lg font-bold text-white shadow-sm">
              SI
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
                  Organization
                </p>
                {data.isDemo ? (
                  <span className="rounded-md bg-teal px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    Demo
                  </span>
                ) : null}
              </div>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
                {data.organization.name}
              </h2>
              <p className="mt-1 text-sm text-white/70">
                {data.tradeName ?? data.organization.shortName} · ID {data.organization.id}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:min-w-[16rem]">
            <MetricChip label="Currency" value={data.defaultCurrency || '—'} />
            <MetricChip label="Timezone" value={data.timezone || '—'} />
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <SettingsSection
          className="lg:col-span-2"
          icon={Building2}
          title="Legal identity"
          description="Registered names and tax identifiers used on documents and reports."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoTile label="Legal name" value={data.legalName} />
            <InfoTile label="Trade / short name" value={data.tradeName ?? data.organization.shortName} />
            <InfoTile label="NTN" value={data.ntn ?? data.taxRegistration} />
            <InfoTile label="STRN" value={data.strn} />
            <InfoTile label="Tax registration" value={data.taxRegistration} />
            <InfoTile label="Portal mode" value={data.isDemo ? 'Demonstration' : 'Production'} />
          </div>
        </SettingsSection>

        <SettingsSection
          icon={Wallet}
          title="Fiscal defaults"
          description="Defaults applied across procurement and finance."
        >
          <div className="space-y-3">
            <InfoTile label="Default currency" value={data.defaultCurrency} />
            <InfoTile label="Fiscal year starts" value={fiscalMonth} />
            <InfoTile label="Timezone" value={data.timezone} />
            <InfoTile
              label="Last updated"
              value={data.updatedAt ? formatDateTime(data.updatedAt) : '—'}
            />
          </div>
        </SettingsSection>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SettingsSection
          icon={MapPin}
          title="Registered address"
          description="Primary business address for correspondence."
        >
          <p className="text-sm leading-relaxed text-navy">
            {data.address?.trim() || 'No address on file.'}
          </p>
        </SettingsSection>

        <SettingsSection
          icon={Globe2}
          title="Contact channels"
          description="Support and public contact details."
        >
          <div className="space-y-3">
            <ContactRow icon={Mail} label="Support email" value={data.supportEmail} />
            <ContactRow icon={Phone} label="Phone" value={data.phone} />
            <ContactRow icon={Globe2} label="Website" value={data.website} />
          </div>
        </SettingsSection>
      </div>

      <Card className="border-teal/25 bg-teal-soft/60">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-teal p-2 text-white">
              <ShieldCheck className="size-4" aria-hidden />
            </div>
            <div>
              <p className="text-sm font-semibold text-navy">Access & compliance</p>
              <p className="mt-0.5 text-sm text-text-secondary">
                Manage who can change organization settings from Roles and Users & Roles.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link to="/admin/roles">Roles</Link>
            </Button>
            <Button variant="teal" asChild>
              <Link to="/admin/employees">Users & Roles</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function MetricChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 backdrop-blur-sm">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-white/55">{label}</p>
      <p className="mt-0.5 truncate text-sm font-semibold text-white">{value}</p>
    </div>
  )
}

function SettingsSection({
  icon: Icon,
  title,
  description,
  children,
  className,
}: {
  icon: typeof Building2
  title: string
  description: string
  children: ReactNode
  className?: string
}) {
  return (
    <Card className={cn('min-w-0 overflow-hidden', className)}>
      <CardHeader className="border-b border-border/80 bg-muted/40 pb-4">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-navy p-2 text-white shadow-sm">
            <Icon className="size-4" aria-hidden />
          </div>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <p className="mt-1 text-xs text-text-secondary">{description}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-5">{children}</CardContent>
    </Card>
  )
}

function InfoTile({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-xl border border-border/80 bg-app-bg/70 px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">{label}</p>
      <p className="mt-1 text-sm font-semibold text-navy">{value?.trim() ? value : '—'}</p>
    </div>
  )
}

function ContactRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail
  label: string
  value?: string | null
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-app-bg/70 px-3 py-2.5">
      <div className="rounded-lg bg-teal-soft p-2 text-teal-hover">
        <Icon className="size-4" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-navy">{value?.trim() ? value : '—'}</p>
      </div>
    </div>
  )
}

export default CompanySettingsPage
