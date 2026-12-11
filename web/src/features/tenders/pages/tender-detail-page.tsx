import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Gavel, Plus } from 'lucide-react'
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/format'
import { LINKED, tenderRelatedLinks } from '@/features/shared/linked-workflow'
import { useTender } from '../hooks/use-tenders'

export function TenderDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useTender(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  const isPrimaryChain = id === LINKED.tender.id || data.tenderNumber === LINKED.tender.number

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Tender"
        title={data.title}
        description={data.tenderNumber}
        status={String(data.stage)}
        metrics={[
          { label: 'Department', value: data.departmentName || '—' },
          {
            label: 'Deadline',
            value: data.submissionDeadline ? formatDate(data.submissionDeadline) : '—',
          },
          {
            label: 'Est. value',
            value:
              data.estimatedValue != null
                ? formatCurrency(data.estimatedValue, data.currency)
                : '—',
          },
          { label: 'Missing docs', value: String(data.missingDocuments ?? 0) },
        ]}
        actions={
          <>
            <Button
              variant="outline"
              asChild
              className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
            >
              <Link to="/tenders">
                <ArrowLeft className="size-4" />
                Back
              </Link>
            </Button>
            <Button variant="teal" asChild>
              <Link to="/purchase-orders/new">
                <Plus className="size-4" />
                Create PO
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <DetailSection
          className="lg:col-span-2"
          icon={Gavel}
          title="Tender details"
          description="Authority, schedule, and award linkage."
        >
          <InfoTileGrid>
            <InfoTile label="Department" value={data.departmentName} />
            <InfoTile label="Procurement authority" value={data.procurementAuthority} />
            <InfoTile label="Submission deadline" value={formatDate(data.submissionDeadline)} />
            <InfoTile
              label="Opening date"
              value={data.openingDate ? formatDate(data.openingDate) : '—'}
            />
            <InfoTile
              label="Estimated value"
              value={
                data.estimatedValue != null
                  ? formatCurrency(data.estimatedValue, data.currency)
                  : '—'
              }
            />
            <InfoTile label="Missing documents" value={String(data.missingDocuments ?? 0)} />
            <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
            {isPrimaryChain ? (
              <InfoTile label="Awarded supplier">
                <RecordRefLink reference={LINKED.supplier.name} to={LINKED.supplier.path} />
              </InfoTile>
            ) : null}
          </InfoTileGrid>
        </DetailSection>

        <RelatedRecordsCard
          description="Follow CDR, purchase order, supplier, and expenses linked to this tender."
          links={
            isPrimaryChain
              ? tenderRelatedLinks()
              : [
                  { label: 'CDR module', value: 'Open CDR list', to: '/cdr' },
                  { label: 'Purchase orders', value: 'Create / track PO', to: '/purchase-orders' },
                  { label: 'Expenses', value: 'Tender expenses', to: '/expenses' },
                  { label: 'Documents', value: 'Tender documents', to: '/documents' },
                ]
          }
        />
      </div>

      {isPrimaryChain ? (
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border/80 bg-muted/40 pb-4">
            <CardTitle className="text-base">Workflow chain</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 p-4 sm:p-5">
            {[
              { label: 'CDR', to: LINKED.cdr.path },
              { label: 'Purchase order', to: LINKED.purchaseOrder.path },
              { label: 'Letter of credit', to: LINKED.letterOfCredit.path },
              { label: 'Shipment', to: LINKED.shipment.path },
              { label: 'Stock in-hand', to: LINKED.stockInHand.path },
              { label: 'Delivery', to: LINKED.delivery.path },
            ].map((step, index) => (
              <span key={step.to} className="inline-flex items-center gap-2">
                {index > 0 ? <span className="text-text-secondary">→</span> : null}
                <Link
                  className="rounded-full border border-border bg-app-bg px-3 py-1.5 text-sm font-semibold text-navy transition hover:border-teal hover:bg-teal-soft hover:text-teal-hover"
                  to={step.to}
                >
                  {step.label}
                </Link>
              </span>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}

export default TenderDetailPage
