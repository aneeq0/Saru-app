import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Truck } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { RelatedRecordsCard, RecordRefLink } from '@/components/shared/related-records-card'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import { deliveryRelatedLinks, LINKED } from '@/features/shared/linked-workflow'
import { useDelivery } from '../hooks/use-deliveries'

export function DeliveryDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useDelivery(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Delivery"
        title={data.deliveryNumber}
        description={String(data.departmentName)}
        status={String(data.status)}
        metrics={[
          { label: 'Destination', value: data.destination || '—' },
          {
            label: 'Scheduled',
            value: data.scheduledDate ? formatDate(data.scheduledDate) : '—',
          },
          { label: 'Items', value: String(data.itemCount) },
          { label: 'Challan', value: data.challanNumber || '—' },
        ]}
        actions={
          <Button
            variant="outline"
            asChild
            className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
          >
            <Link to="/deliveries">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <DetailSection
          className="lg:col-span-2"
          icon={Truck}
          title="Delivery details"
          description="Outbound shipment schedule and acknowledgements."
        >
          <InfoTileGrid>
            <InfoTile label="Purchase order">
              <RecordRefLink
                reference={LINKED.purchaseOrder.number}
                to={LINKED.purchaseOrder.path}
              />
            </InfoTile>
            <InfoTile label="Tender">
              <RecordRefLink reference={LINKED.tender.number} to={LINKED.tender.path} />
            </InfoTile>
            <InfoTile label="Contract / reference" value={data.contractNumber} />
            <InfoTile label="Destination" value={data.destination} />
            <InfoTile label="Scheduled" value={formatDate(data.scheduledDate)} />
            <InfoTile
              label="Dispatched"
              value={data.dispatchDate ? formatDate(data.dispatchDate) : '—'}
            />
            <InfoTile label="Challan" value={data.challanNumber} />
            <InfoTile label="Items" value={String(data.itemCount)} />
            <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
          </InfoTileGrid>
        </DetailSection>
        <RelatedRecordsCard links={deliveryRelatedLinks()} />
      </div>
    </div>
  )
}

export default DeliveryDetailPage
