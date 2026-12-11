import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, Truck, UserRound } from 'lucide-react'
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
import { formatDate, formatNumber } from '@/lib/format'
import { LINKED, supplierRelatedLinks } from '@/features/shared/linked-workflow'
import { useSupplier } from '../hooks/use-suppliers'

export function SupplierDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useSupplier(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  const showChain =
    id === LINKED.supplier.id ||
    data.name === LINKED.supplier.name ||
    data.name.toLowerCase().includes('karachi medical')

  const onTime =
    data.onTimeDeliveryRate != null
      ? `${formatNumber(data.onTimeDeliveryRate * 100, { maximumFractionDigits: 1 })}%`
      : '—'

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Supplier"
        title={data.name}
        description={`Supplier code ${data.code}`}
        status={String(data.status)}
        metrics={[
          { label: 'Country', value: data.country || '—' },
          { label: 'On-time', value: onTime },
          { label: 'Contact', value: data.contactName || '—' },
          { label: 'Updated', value: formatDate(data.updatedAt) },
        ]}
        actions={
          <Button variant="outline" asChild className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy">
            <Link to="/suppliers">
              <ArrowLeft className="size-4" />
              Back to list
            </Link>
          </Button>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <DetailSection
            icon={Truck}
            title="Supplier profile"
            description="Trading identity and performance indicators."
          >
            <InfoTileGrid>
              <InfoTile label="Code" value={data.code} />
              <InfoTile label="Name" value={data.name} />
              <InfoTile label="Country" value={data.country} />
              <InfoTile label="Status" value={String(data.status)} />
              <InfoTile label="On-time delivery" value={onTime} />
              <InfoTile
                label="Discrepancy rate"
                value={
                  data.discrepancyRate != null
                    ? `${formatNumber(data.discrepancyRate * 100, { maximumFractionDigits: 1 })}%`
                    : '—'
                }
              />
            </InfoTileGrid>
          </DetailSection>

          <DetailSection icon={UserRound} title="Primary contact">
            <InfoTileGrid>
              <InfoTile label="Contact name" value={data.contactName} />
              <InfoTile label="Email">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5 text-teal" />
                  {data.email || '—'}
                </span>
              </InfoTile>
              <InfoTile label="Phone">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5 text-teal" />
                  {data.phone || '—'}
                </span>
              </InfoTile>
              <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
            </InfoTileGrid>
          </DetailSection>
        </div>

        <RelatedRecordsCard
          description="Purchase orders, shipments, LC, products, and tenders for this supplier."
          links={
            showChain
              ? supplierRelatedLinks()
              : [
                  { label: 'Purchase orders', value: 'Open PO list', to: '/purchase-orders' },
                  { label: 'Stock in transit', value: 'Shipments', to: '/stock-transit' },
                  { label: 'Products', value: 'Catalogue', to: '/products' },
                ]
          }
        />
      </div>
    </div>
  )
}

export default SupplierDetailPage
