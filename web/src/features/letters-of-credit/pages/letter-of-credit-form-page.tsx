import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LetterOfCreditFormPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Letter of Credit"
        description="Register an LC against a purchase order and supplier shipment."
        actions={
          <Button variant="outline" asChild>
            <Link to="/letters-of-credit">Cancel</Link>
          </Button>
        }
      />
      <Card>
        <CardContent className="grid gap-4 p-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="lcRef">LC reference</Label>
            <Input id="lcRef" placeholder="LC-..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bank">Bank name</Label>
            <Input id="bank" placeholder="Issuing bank" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="po">Purchase order</Label>
            <Input id="po" placeholder="PO-..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">LC amount</Label>
            <Input id="amount" type="number" placeholder="0.00" />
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
