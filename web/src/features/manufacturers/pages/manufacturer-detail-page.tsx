import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Factory, MapPin } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { RelatedRecordsCard } from '@/components/shared/related-records-card'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import { LINKED, manufacturerRelatedLinks } from '@/features/shared/linked-workflow'
import { useManufacturer } from '../hooks/use-manufacturers'

export function ManufacturerDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useManufacturer(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  const showChain = id === LINKED.manufacturer.id

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Manufacturer"
        title={data.name}
        description={`Partner code ${data.code}`}
        status={String(data.status)}
        metrics={[
          { label: 'Code', value: data.code },
          { label: 'Country', value: data.country || '—' },
          { label: 'Updated', value: formatDate(data.updatedAt) },
        ]}
        actions={
          <Button variant="outline" asChild className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy">
            <Link to="/manufacturers">
              <ArrowLeft className="size-4" />
              Back to list
            </Link>
          </Button>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <DetailSection
          className="lg:col-span-2"
          icon={Factory}
          title="Manufacturer profile"
          description="Registration details used across products and procurement."
        >
          <InfoTileGrid>
            <InfoTile label="Code" value={data.code} />
            <InfoTile label="Name" value={data.name} />
            <InfoTile label="Country" value={data.country} />
            <InfoTile label="Status" value={String(data.status)} />
            <InfoTile label="Created" value={formatDate(data.createdAt)} />
            <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
          </InfoTileGrid>
        </DetailSection>

        <RelatedRecordsCard
          links={
            showChain
              ? manufacturerRelatedLinks()
              : [
                  { label: 'Products', value: 'Catalogue', to: '/products' },
                  { label: 'Suppliers', value: 'Partners', to: '/suppliers' },
                ]
          }
        />
      </div>

      <DetailSection icon={MapPin} title="Operating region" description="Primary manufacturing geography.">
        <p className="text-sm font-semibold text-navy">{data.country || 'Not specified'}</p>
      </DetailSection>
    </div>
  )
}

export default ManufacturerDetailPage
