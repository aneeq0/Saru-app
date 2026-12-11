import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Receipt } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { RelatedRecordsCard, RecordRefLink } from '@/components/shared/related-records-card'
import { Button } from '@/components/ui/button'
import { expenseRelatedLinks, LINKED } from '@/features/shared/linked-workflow'

export default function ExpenseDetailPage() {
  const { id } = useParams()
  const expense = LINKED.expenses.find((e) => e.id === id) ?? LINKED.expenses[1]

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Expense"
        title={expense.number}
        description={expense.label}
        status="Pending approval"
        metrics={[
          { label: 'Category', value: expense.label },
          { label: 'Amount', value: 'PKR 12,500' },
          { label: 'Tender', value: LINKED.tender.number },
          { label: 'Method', value: 'Bank transfer' },
        ]}
        actions={
          <Button
            variant="outline"
            asChild
            className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
          >
            <Link to="/expenses">
              <ArrowLeft className="size-4" />
              Back
            </Link>
          </Button>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <DetailSection
          className="lg:col-span-2"
          icon={Receipt}
          title="Expense details"
          description="Cost allocation against tender and purchase order."
        >
          <InfoTileGrid>
            <InfoTile label="Category" value={expense.label} />
            <InfoTile label="Amount" value="PKR 12,500" />
            <InfoTile label="Related tender">
              <RecordRefLink reference={LINKED.tender.number} to={LINKED.tender.path} />
            </InfoTile>
            <InfoTile label="Related PO">
              <RecordRefLink
                reference={LINKED.purchaseOrder.number}
                to={LINKED.purchaseOrder.path}
              />
            </InfoTile>
            <InfoTile label="Payment method" value="Bank transfer" />
            <InfoTile label="Status" value="Pending approval" />
          </InfoTileGrid>
        </DetailSection>
        <RelatedRecordsCard links={expenseRelatedLinks(expense.id)} />
      </div>
    </div>
  )
}
