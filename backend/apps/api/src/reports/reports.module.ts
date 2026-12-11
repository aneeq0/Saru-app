import { Controller, Get, Module, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
class ReportsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('catalog')
  @RequirePermissions('reports:view')
  catalog() {
    return {
      data: [
        { id: 'tender-participation', name: 'Tender participation report', category: 'tender' },
        { id: 'tender-awarded', name: 'Awarded tender report', category: 'tender' },
        { id: 'tender-non-awarded', name: 'Non-awarded tender report', category: 'tender' },
        { id: 'purchase-orders', name: 'Purchase order report', category: 'procurement' },
        { id: 'supplier-performance', name: 'Supplier performance report', category: 'procurement' },
        { id: 'delivery-performance', name: 'Delivery performance report', category: 'procurement' },
        { id: 'stock-summary', name: 'Stock summary', category: 'inventory' },
        { id: 'stock-transit', name: 'Stock in transit', category: 'inventory' },
        { id: 'expenses', name: 'Total expenses', category: 'financial' },
        { id: 'cdr-financial', name: 'CDR financial report', category: 'financial' },
      ],
    };
  }

  @Get('tenders')
  @RequirePermissions('reports:view')
  async tenders(@Query('status') status?: string) {
    const rows = await this.prisma.tender.findMany({
      where: status ? { status: status.toUpperCase() as any } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: { securities: true, purchaseOrders: true },
    });
    return {
      data: rows.map((t) => ({
        reference: t.reference,
        title: t.title,
        status: t.status.toLowerCase(),
        estimatedValue: t.estimatedValue != null ? Number(t.estimatedValue) : null,
        cdrCount: t.securities.length,
        purchaseOrderCount: t.purchaseOrders.length,
        submissionDeadline: t.submissionDeadline,
      })),
      exportFormats: ['pdf', 'excel'],
    };
  }

  @Get('procurement')
  @RequirePermissions('reports:view')
  async procurement() {
    const [purchaseOrders, expenses] = await Promise.all([
      this.prisma.purchaseOrder.findMany({
        take: 200,
        orderBy: { createdAt: 'desc' },
        include: { supplier: true },
      }),
      this.prisma.expense.groupBy({
        by: ['category'],
        _sum: { amount: true },
      }),
    ]);
    return {
      data: {
        purchaseOrders: purchaseOrders.map((po) => ({
          number: po.number,
          supplier: po.supplier.name,
          status: po.status.toLowerCase(),
          totalAmount: Number(po.totalAmount),
        })),
        expensesByCategory: expenses.map((e) => ({
          category: e.category.toLowerCase(),
          amount: Number(e._sum.amount ?? 0),
        })),
      },
      exportFormats: ['pdf', 'excel'],
    };
  }

  @Get('inventory')
  @RequirePermissions('reports:view')
  async inventory() {
    const [balances, transit] = await Promise.all([
      this.prisma.inventoryBalance.aggregate({
        _sum: { available: true, reserved: true, damaged: true, onHand: true },
      }),
      this.prisma.importShipment.count({
        where: { status: { in: ['IN_TRANSIT', 'SHIPPED', 'ARRIVED_AT_PORT', 'UNDER_CUSTOMS_CLEARANCE'] } },
      }),
    ]);
    return {
      data: {
        available: Number(balances._sum.available ?? 0),
        reserved: Number(balances._sum.reserved ?? 0),
        damaged: Number(balances._sum.damaged ?? 0),
        onHand: Number(balances._sum.onHand ?? 0),
        inTransitShipments: transit,
      },
      exportFormats: ['pdf', 'excel'],
    };
  }
}

@Module({ controllers: [ReportsController] })
export class ReportsModule {}
