import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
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
import { useSecurity } from '../hooks/use-securities'

export function SecurityDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useSecurity(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Security instrument"
        title={data.reference}
        description={String(data.type)}
        status={String(data.status)}
        metrics={[
          { label: 'Amount', value: formatCurrency(data.amount, data.currency) },
          { label: 'Bank', value: String(data.issuingBank) },
          { label: 'Issue', value: formatDate(data.issueDate) },
          { label: 'Expiry', value: formatDate(data.expiryDate) },
        ]}
        actions={
          <Button
            variant="outline"
            asChild
            className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
          >
            <Link to="/securities">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />

      <DetailSection
        icon={ShieldCheck}
        title="Instrument details"
        description="Bank guarantee or deposit linked to tender or contract."
      >
        <InfoTileGrid>
          <InfoTile label="Issuing bank" value={String(data.issuingBank)} />
          <InfoTile label="Amount" value={formatCurrency(data.amount, data.currency)} />
          <InfoTile label="Issue date" value={formatDate(data.issueDate)} />
          <InfoTile label="Expiry date" value={formatDate(data.expiryDate)} />
          <InfoTile label="Beneficiary" value={String(data.beneficiary)} />
          <InfoTile label="Linked tender" value={String(data.linkedTenderNumber ?? '—')} />
          <InfoTile
            label="Linked contract"
            value={String(data.linkedContractNumber ?? '—')}
          />
          <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
        </InfoTileGrid>
      </DetailSection>
    </div>
  )
}

export default SecurityDetailPage
