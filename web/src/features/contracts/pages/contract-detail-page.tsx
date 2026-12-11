import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ScrollText } from 'lucide-react'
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
import { useContract } from '../hooks/use-contracts'

export function ContractDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useContract(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Contract"
        title={data.contractNumber}
        description={String(data.departmentName)}
        status={String(data.status)}
        metrics={[
          {
            label: 'Awarded',
            value: formatCurrency(data.awardedValue, data.currency),
          },
          {
            label: 'Fulfilled',
            value: formatCurrency(data.fulfilledValue, data.currency),
          },
          { label: 'Tender', value: String(data.tenderNumber) },
          { label: 'Start', value: formatDate(data.startDate) },
        ]}
        actions={
          <Button
            variant="outline"
            asChild
            className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
          >
            <Link to="/contracts">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />

      <DetailSection
        icon={ScrollText}
        title="Contract details"
        description="Award value, fulfilment progress, and term dates."
      >
        <InfoTileGrid>
          <InfoTile label="Tender" value={String(data.tenderNumber)} />
          <InfoTile
            label="Awarded value"
            value={formatCurrency(data.awardedValue, data.currency)}
          />
          <InfoTile
            label="Fulfilled value"
            value={formatCurrency(data.fulfilledValue, data.currency)}
          />
          <InfoTile label="Start date" value={formatDate(data.startDate)} />
          <InfoTile
            label="End date"
            value={data.endDate ? formatDate(data.endDate) : '—'}
          />
          <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
        </InfoTileGrid>
      </DetailSection>
    </div>
  )
}

export default ContractDetailPage
