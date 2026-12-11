import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ClipboardList, FileCheck2 } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { RelatedRecordsCard, RecordRefLink } from '@/components/shared/related-records-card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LINKED, purchaseOrderRelatedLinks } from '@/features/shared/linked-workflow'

const TIMELINE = [
  'Purchase requisition created',
  'Purchase order drafted',
  'Submitted for approval',
  'Purchase order approved',
  'Purchase order issued',
  'Sent to supplier',
  'Supplier confirmation received',
  'Products prepared',
  'Products dispatched',
  'Products received',
  'Quality and quantity inspection',
  'Invoice received',
  'Payment processed',
  'Purchase order completed',
]

export default function PurchaseOrderDetailPage() {
  const { id } = useParams()
  const currentStep = 5

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Purchase order"
        title={LINKED.purchaseOrder.number}
        description={`Record ${id ?? LINKED.purchaseOrder.id}`}
        status="Issued"
        metrics={[
          { label: 'Supplier', value: LINKED.supplier.name },
          { label: 'Tender', value: LINKED.tender.number },
          { label: 'Total', value: 'PKR 4,250,000' },
          { label: 'ETA', value: '2026-04-18' },
        ]}
        actions={
          <>
            <Button
              variant="outline"
              asChild
              className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
            >
              <Link to="/purchase-orders">
                <ArrowLeft className="size-4" />
                Back
              </Link>
            </Button>
            <Button variant="teal">
              <FileCheck2 className="size-4" />
              Issue purchase order
            </Button>
          </>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <DetailSection icon={ClipboardList} title="Summary" description="Commercial header for this PO.">
          <InfoTileGrid className="sm:grid-cols-1">
            <InfoTile label="Tender">
              <RecordRefLink reference={LINKED.tender.number} to={LINKED.tender.path} />
            </InfoTile>
            <InfoTile label="Supplier">
              <RecordRefLink reference={LINKED.supplier.name} to={LINKED.supplier.path} />
            </InfoTile>
            <InfoTile label="Total amount" value="PKR 4,250,000" />
            <InfoTile label="Expected delivery" value="2026-04-18" />
          </InfoTileGrid>
        </DetailSection>

        <DetailSection
          className="lg:col-span-2"
          icon={FileCheck2}
          title="Lifecycle timeline"
          description="Progress from requisition through completion."
        >
          <ol className="space-y-2">
            {TIMELINE.map((step, index) => {
              const done = index < currentStep
              return (
                <li
                  key={step}
                  className={cn(
                    'flex items-start gap-3 rounded-xl border px-3 py-2 text-sm',
                    done
                      ? 'border-teal/30 bg-teal-soft/60 text-navy'
                      : 'border-border/80 bg-app-bg/50 text-text-secondary',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                      done ? 'bg-teal text-white' : 'border border-border bg-surface',
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="font-medium">{step}</span>
                </li>
              )
            })}
          </ol>
        </DetailSection>
      </div>

      <RelatedRecordsCard
        description="This PO is linked through award → supplier → LC/shipment → stock → delivery → expenses."
        links={purchaseOrderRelatedLinks()}
      />
    </div>
  )
}
