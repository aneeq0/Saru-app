import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Landmark } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { RelatedRecordsCard, RecordRefLink } from '@/components/shared/related-records-card'
import { Button } from '@/components/ui/button'
import { LINKED, lcRelatedLinks } from '@/features/shared/linked-workflow'

export default function LetterOfCreditDetailPage() {
  const { id } = useParams()

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Letter of credit"
        title={LINKED.letterOfCredit.number}
        description={`Record ${id ?? LINKED.letterOfCredit.id}`}
        status="Active"
        metrics={[
          { label: 'Bank', value: 'MCB Bank' },
          { label: 'Amount', value: 'USD 48,500' },
          { label: 'PO', value: LINKED.purchaseOrder.number },
          { label: 'Expiry', value: '2026-05-31' },
        ]}
        actions={
          <Button
            variant="outline"
            asChild
            className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
          >
            <Link to="/letters-of-credit">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <DetailSection
          className="lg:col-span-2"
          icon={Landmark}
          title="LC details"
          description="Bank instrument linked to purchase order and shipment."
        >
          <InfoTileGrid>
            <InfoTile label="Bank" value="MCB Bank" />
            <InfoTile label="Amount" value="USD 48,500" />
            <InfoTile label="Purchase order">
              <RecordRefLink
                reference={LINKED.purchaseOrder.number}
                to={LINKED.purchaseOrder.path}
              />
            </InfoTile>
            <InfoTile label="Beneficiary">
              <RecordRefLink reference={LINKED.supplier.name} to={LINKED.supplier.path} />
            </InfoTile>
            <InfoTile label="Shipment">
              <RecordRefLink reference={LINKED.shipment.number} to={LINKED.shipment.path} />
            </InfoTile>
            <InfoTile label="Issue / expiry" value="2026-02-20 / 2026-05-31" />
          </InfoTileGrid>
        </DetailSection>
        <RelatedRecordsCard links={lcRelatedLinks()} />
      </div>
    </div>
  )
}
