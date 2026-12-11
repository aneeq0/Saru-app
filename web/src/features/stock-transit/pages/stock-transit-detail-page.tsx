import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, PackageSearch, Ship } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { RelatedRecordsCard, RecordRefLink } from '@/components/shared/related-records-card'
import { Button } from '@/components/ui/button'
import { LINKED, shipmentRelatedLinks } from '@/features/shared/linked-workflow'

export default function StockTransitDetailPage() {
  const { id } = useParams()

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Stock in transit"
        title={LINKED.shipment.number}
        description={`Shipment ${id ?? LINKED.shipment.id}`}
        status="In transit"
        metrics={[
          { label: 'Location', value: 'Port Qasim' },
          { label: 'ETA', value: '2026-04-12' },
          { label: 'PO', value: LINKED.purchaseOrder.number },
          { label: 'Tracking', value: 'MSK-449201' },
        ]}
        actions={
          <Button
            variant="outline"
            asChild
            className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
          >
            <Link to="/stock-transit">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <DetailSection icon={Ship} title="Transit details" description="Current movement and ownership links.">
          <InfoTileGrid className="sm:grid-cols-1">
            <InfoTile label="Purchase order">
              <RecordRefLink
                reference={LINKED.purchaseOrder.number}
                to={LINKED.purchaseOrder.path}
              />
            </InfoTile>
            <InfoTile label="Supplier">
              <RecordRefLink reference={LINKED.supplier.name} to={LINKED.supplier.path} />
            </InfoTile>
            <InfoTile label="Current location" value="Port Qasim" />
            <InfoTile label="Destination warehouse" value="Main Karachi WH" />
            <InfoTile label="Tracking number" value="MSK-449201" />
            <InfoTile label="Linked LC">
              <RecordRefLink
                reference={LINKED.letterOfCredit.number}
                to={LINKED.letterOfCredit.path}
              />
            </InfoTile>
          </InfoTileGrid>
        </DetailSection>

        <DetailSection
          icon={PackageSearch}
          title="Customs & arrival"
          description="Clearance and product linkage."
        >
          <InfoTileGrid className="sm:grid-cols-1">
            <InfoTile label="Expected arrival" value="2026-04-12" />
            <InfoTile label="Customs status" value="Pending clearance" />
            <InfoTile label="Product">
              <RecordRefLink reference={LINKED.product.name} to={LINKED.product.path} />
            </InfoTile>
            <InfoTile label="Insurance" value="Covered — policy INS-8821" />
          </InfoTileGrid>
        </DetailSection>

        <RelatedRecordsCard links={shipmentRelatedLinks()} />
      </div>
    </div>
  )
}
