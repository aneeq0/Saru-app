import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BadgeDollarSign, Landmark } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { RelatedRecordsCard, RecordRefLink } from '@/components/shared/related-records-card'
import { Button } from '@/components/ui/button'
import { LINKED, cdrRelatedLinks } from '@/features/shared/linked-workflow'

export default function CdrDetailPage() {
  const { id } = useParams()

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Call Deposit Receipt"
        title={LINKED.cdr.number}
        description={`Record ${id ?? LINKED.cdr.id}`}
        status="Submitted"
        metrics={[
          { label: 'Amount', value: 'PKR 500,000' },
          { label: 'Bank', value: 'Habib Bank' },
          { label: 'Tender', value: LINKED.tender.number },
          { label: 'Expiry', value: '2026-06-30' },
        ]}
        actions={
          <>
            <Button
              variant="outline"
              asChild
              className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
            >
              <Link to="/cdr">
                <ArrowLeft className="size-4" />
                Back
              </Link>
            </Button>
            <Button
              variant="outline"
              className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
            >
              Request refund
            </Button>
            <Button variant="teal">Verify CDR</Button>
          </>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <DetailSection
          className="lg:col-span-2"
          icon={Landmark}
          title="CDR registration"
          description="Bank instrument details linked to tender participation."
        >
          <InfoTileGrid>
            <InfoTile label="Bank / branch" value="Habib Bank — Clifton" />
            <InfoTile label="Amount" value="PKR 500,000" />
            <InfoTile label="Tender reference">
              <RecordRefLink reference={LINKED.tender.number} to={LINKED.tender.path} />
            </InfoTile>
            <InfoTile label="Beneficiary" value="Procurement Authority" />
            <InfoTile label="Issue date" value="2026-02-10" />
            <InfoTile label="Expiry date" value="2026-06-30" />
          </InfoTileGrid>
        </DetailSection>
        <RelatedRecordsCard links={cdrRelatedLinks()} />
      </div>

      <DetailSection
        icon={BadgeDollarSign}
        title="Refund & release"
        description="After award or non-award, request release or refund while keeping tender linkage."
        actions={
          <Button variant="outline" asChild>
            <Link to={LINKED.tender.path}>Open linked tender</Link>
          </Button>
        }
      >
        <p className="text-sm leading-relaxed text-text-secondary">
          Refund workflows update CDR status and remain auditable against the tender and related
          purchase order.
        </p>
      </DetailSection>
    </div>
  )
}
