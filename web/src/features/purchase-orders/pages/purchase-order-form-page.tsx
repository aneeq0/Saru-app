import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function PurchaseOrderFormPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Create purchase order"
        description="Draft a purchase order from an awarded tender or direct procurement request."
        actions={
          <Button variant="outline" asChild>
            <Link to="/purchase-orders">Cancel</Link>
          </Button>
        }
      />
      <Card>
        <CardContent className="grid gap-4 p-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="tenderRef">Tender reference</Label>
            <Input id="tenderRef" placeholder="TND-2026-014" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="supplier">Supplier</Label>
            <Input id="supplier" placeholder="Select supplier" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deliveryLocation">Delivery location</Label>
            <Input id="deliveryLocation" placeholder="Warehouse / site" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expectedDelivery">Expected delivery date</Label>
            <Input id="expectedDelivery" type="date" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="paymentTerms">Payment terms</Label>
            <Input id="paymentTerms" placeholder="Net 30 / LC sight" />
          </div>
          <div className="md:col-span-2 flex justify-end gap-2">
            <Button variant="outline">Save draft</Button>
            <Button>Submit for approval</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
