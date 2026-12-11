import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Container } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/format'
import { useImport } from '../hooks/use-imports'

export function ImportDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useImport(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Import shipment"
        title={data.reference}
        description={String(data.supplierName)}
        status={String(data.status)}
        metrics={[
          {
            label: 'Total value',
            value: formatCurrency(data.totalValue, data.currency),
          },
          { label: 'Items', value: String(data.itemCount) },
          { label: 'Method', value: String(data.shippingMethod) },
          {
            label: 'ETA',
            value: data.expectedArrival ? formatDate(data.expectedArrival) : '—',
          },
        ]}
        actions={
          <Button
            variant="outline"
            asChild
            className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
          >
            <Link to="/imports">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />

      <DetailSection
        icon={Container}
        title="Import details"
        description="Supplier, logistics, and valuation for this inbound shipment."
      >
        <InfoTileGrid>
          <InfoTile label="Supplier" value={String(data.supplierName)} />
          <InfoTile label="Manufacturer" value={String(data.manufacturerName ?? '—')} />
          <InfoTile label="Shipping method" value={String(data.shippingMethod)} />
          <InfoTile
            label="Expected arrival"
            value={data.expectedArrival ? formatDate(data.expectedArrival) : '—'}
          />
          <InfoTile
            label="Actual arrival"
            value={data.actualArrival ? formatDate(data.actualArrival) : '—'}
          />
          <InfoTile label="Currency" value={String(data.currency)} />
          <InfoTile label="Exchange rate" value={String(data.exchangeRate)} />
          <InfoTile label="Items" value={String(data.itemCount)} />
          <InfoTile
            label="Total value"
            value={formatCurrency(data.totalValue, data.currency)}
          />
          <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
        </InfoTileGrid>
      </DetailSection>
    </div>
  )
}

export default ImportDetailPage
