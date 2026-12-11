import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'
import { toast } from 'sonner'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { ConfirmActionDialog } from '@/components/shared/confirm-action-dialog'
import { PermissionGuard } from '@/components/shared/permission-guard'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/format'
import { getUserFacingErrorMessage } from '@/services/api/errors'
import { useFinalizeInvoice, useInvoice } from '../hooks/use-invoices'

export function InvoiceDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useInvoice(id)
  const finalize = useFinalizeInvoice(id)
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  const canFinalize = data.status === 'draft' || data.status === 'pending_approval'

  const handleFinalize = async () => {
    try {
      await finalize.mutateAsync()
      toast.success('Invoice finalized and issued.')
      setConfirmOpen(false)
    } catch (err) {
      toast.error(getUserFacingErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Invoice"
        title={data.invoiceNumber}
        description={data.departmentName}
        status={data.status}
        metrics={[
          {
            label: 'Grand total',
            value: formatCurrency(data.grandTotal, data.currency),
          },
          {
            label: 'Balance due',
            value: formatCurrency(data.balanceDue, data.currency),
          },
          { label: 'Invoice date', value: formatDate(data.invoiceDate) },
          {
            label: 'Due date',
            value: data.dueDate ? formatDate(data.dueDate) : '—',
          },
        ]}
        actions={
          <>
            <Button
              variant="outline"
              asChild
              className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
            >
              <Link to="/invoices">
                <ArrowLeft className="size-4" />
                Back
              </Link>
            </Button>
            {canFinalize ? (
              <PermissionGuard permission="expenses:finalize">
                <Button variant="teal" onClick={() => setConfirmOpen(true)}>
                  Finalize invoice
                </Button>
              </PermissionGuard>
            ) : null}
          </>
        }
      />

      <DetailSection
        icon={FileText}
        title="Billing summary"
        description="Amounts, dates, and linked contract reference."
      >
        <InfoTileGrid>
          <InfoTile label="Invoice date" value={formatDate(data.invoiceDate)} />
          <InfoTile
            label="Due date"
            value={data.dueDate ? formatDate(data.dueDate) : '—'}
          />
          <InfoTile
            label="Subtotal"
            value={formatCurrency(data.subtotal, data.currency)}
          />
          <InfoTile
            label="Tax"
            value={formatCurrency(data.taxTotal, data.currency)}
          />
          <InfoTile
            label="Grand total"
            value={formatCurrency(data.grandTotal, data.currency)}
          />
          <InfoTile
            label="Amount paid"
            value={formatCurrency(data.amountPaid, data.currency)}
          />
          <InfoTile
            label="Balance due"
            value={formatCurrency(data.balanceDue, data.currency)}
          />
          <InfoTile label="Contract" value={data.contractNumber ?? '—'} />
          <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
        </InfoTileGrid>
      </DetailSection>

      <ConfirmActionDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Finalize invoice?"
        description="This will issue the invoice and make it available for payment allocation. This action cannot be undone in the demo environment."
        confirmLabel="Finalize"
        loading={finalize.isPending}
        onConfirm={handleFinalize}
      />
    </div>
  )
}

export default InvoiceDetailPage
