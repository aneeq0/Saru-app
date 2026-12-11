import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Building2 } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import { useDepartment } from '../hooks/use-departments'

export function DepartmentDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useDepartment(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Department"
        title={data.name}
        description={String(data.code)}
        status={String(data.status)}
        metrics={[
          { label: 'Code', value: String(data.code) },
          { label: 'Type', value: String(data.type) },
          { label: 'City', value: String(data.city ?? '—') },
          { label: 'Contact', value: String(data.contactName ?? '—') },
        ]}
        actions={
          <Button
            variant="outline"
            asChild
            className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
          >
            <Link to="/departments">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />

      <DetailSection
        icon={Building2}
        title="Department profile"
        description="Organisation unit used for deliveries, invoices, and contracts."
      >
        <InfoTileGrid>
          <InfoTile label="Code" value={String(data.code)} />
          <InfoTile label="Name" value={String(data.name)} />
          <InfoTile label="Type" value={String(data.type)} />
          <InfoTile label="City" value={String(data.city ?? '—')} />
          <InfoTile label="Province" value={String(data.province ?? '—')} />
          <InfoTile label="Contact" value={String(data.contactName ?? '—')} />
          <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
        </InfoTileGrid>
      </DetailSection>
    </div>
  )
}

export default DepartmentDetailPage
