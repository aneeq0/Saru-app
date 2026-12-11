import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function CdrFormPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Create CDR"
        description="Register a Call Deposit Receipt for tender participation."
        actions={
          <Button variant="outline" asChild>
            <Link to="/cdr">Cancel</Link>
          </Button>
        }
      />
      <Card>
        <CardContent className="grid gap-4 p-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="cdrNumber">CDR number</Label>
            <Input id="cdrNumber" placeholder="CDR-..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bank">Bank name</Label>
            <Input id="bank" placeholder="Bank name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="branch">Branch name</Label>
            <Input id="branch" placeholder="Branch" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">CDR amount</Label>
            <Input id="amount" type="number" placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tender">Tender reference</Label>
            <Input id="tender" placeholder="TND-..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="beneficiary">Beneficiary name</Label>
            <Input id="beneficiary" placeholder="Beneficiary" />
          </div>
          <div className="md:col-span-2 flex justify-end gap-2">
            <Button variant="outline">Save draft</Button>
            <Button>Submit CDR</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
