import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ExpenseFormPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add expense"
        description="Register tender, CDR, transport, warehouse, or other operational expenses."
        actions={
          <Button variant="outline" asChild>
            <Link to="/expenses">Cancel</Link>
          </Button>
        }
      />
      <Card>
        <CardContent className="grid gap-4 p-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="category">Expense category</Label>
            <Input id="category" placeholder="Tender fees / CDR charges / Transport" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input id="amount" type="number" placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tender">Related tender</Label>
            <Input id="tender" placeholder="TND-..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="po">Related purchase order</Label>
            <Input id="po" placeholder="PO-..." />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" placeholder="Expense description" />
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
