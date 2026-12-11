import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Wallet } from 'lucide-react'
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
import { usePayment } from '../hooks/use-payments'

export function PaymentDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = usePayment(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Payment"
        title={data.paymentReference}
        description={String(data.payer)}
        status={String(data.status)}
        metrics={[
          { label: 'Amount', value: formatCurrency(data.amount, data.currency) },
          {
            label: 'Allocated',
            value: formatCurrency(data.allocatedAmount, data.currency),
          },
          { label: 'Method', value: String(data.method) },
          { label: 'Date', value: formatDate(data.paymentDate) },
        ]}
        actions={
          <Button
            variant="outline"
            asChild
            className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
          >
            <Link to="/payments">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />

      <DetailSection
        icon={Wallet}
        title="Payment details"
        description="Receipt and allocation against open invoices."
      >
        <InfoTileGrid>
          <InfoTile label="Payment date" value={formatDate(data.paymentDate)} />
          <InfoTile label="Amount" value={formatCurrency(data.amount, data.currency)} />
          <InfoTile label="Method" value={String(data.method)} />
          <InfoTile label="Bank reference" value={String(data.bankReference ?? '—')} />
          <InfoTile
            label="Allocated"
            value={formatCurrency(data.allocatedAmount, data.currency)}
          />
          <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
        </InfoTileGrid>
      </DetailSection>
    </div>
  )
}

export default PaymentDetailPage
