import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Package, Pencil } from 'lucide-react'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { RelatedRecordsCard, RecordRefLink } from '@/components/shared/related-records-card'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { PermissionGuard } from '@/components/shared/permission-guard'
import { Button } from '@/components/ui/button'
import { formatDate, formatQuantity } from '@/lib/format'
import { LINKED, productRelatedLinks } from '@/features/shared/linked-workflow'
import { useProduct } from '../hooks/use-products'

export function ProductDetailPage() {
  const { id = '' } = useParams()
  const { data, isLoading, isError, error, refetch } = useProduct(id)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  const manufacturerPath =
    data.manufacturerId === LINKED.manufacturer.id
      ? LINKED.manufacturer.path
      : `/manufacturers/${data.manufacturerId}`

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Product"
        title={data.name}
        description={`${data.sku} · ${data.categoryName}`}
        status={data.status}
        metrics={[
          { label: 'SKU', value: data.sku },
          {
            label: 'Available',
            value: formatQuantity(data.stockAvailable, data.packagingUnit),
          },
          { label: 'Variants', value: String(data.variantCount) },
          { label: 'Updated', value: formatDate(data.updatedAt) },
        ]}
        actions={
          <>
            <Button
              variant="outline"
              asChild
              className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
            >
              <Link to="/products">
                <ArrowLeft className="size-4" />
                Back
              </Link>
            </Button>
            <PermissionGuard permission="products:edit_draft">
              <Button asChild variant="teal">
                <Link to={`/products/${data.id}/edit`}>
                  <Pencil className="size-4" />
                  Edit
                </Link>
              </Button>
            </PermissionGuard>
          </>
        }
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <DetailSection
          className="lg:col-span-2"
          icon={Package}
          title="Product details"
          description="Catalogue identity, origin, and packaging."
        >
          <InfoTileGrid>
            <InfoTile label="SKU" value={data.sku} />
            <InfoTile label="Manufacturer">
              <RecordRefLink reference={data.manufacturerName} to={manufacturerPath} />
            </InfoTile>
            <InfoTile label="Brand" value={data.brand} />
            <InfoTile label="Country of origin" value={data.countryOfOrigin} />
            <InfoTile label="Packaging unit" value={data.packagingUnit} />
            <InfoTile label="Category" value={data.categoryName} />
            <InfoTile
              label="Available stock"
              value={formatQuantity(data.stockAvailable, data.packagingUnit)}
            />
            <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
            <InfoTile className="sm:col-span-2" label="Description">
              <span className="font-medium leading-relaxed text-text">
                {data.description || 'No description provided.'}
              </span>
            </InfoTile>
          </InfoTileGrid>
        </DetailSection>

        <RelatedRecordsCard
          description="Stock, shipments, purchase orders, suppliers, and tenders for this product."
          links={[
            ...productRelatedLinks().filter((l) => l.label !== 'Manufacturer'),
            {
              label: 'Stock balances',
              value: data.sku,
              to: LINKED.stockInHand.path,
            },
            {
              label: 'Documents',
              value: 'Product files',
              to: `/documents?q=${encodeURIComponent(data.sku)}`,
            },
          ]}
        />
      </div>
    </div>
  )
}

export default ProductDetailPage
