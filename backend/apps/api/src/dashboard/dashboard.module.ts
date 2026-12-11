import { Controller, Get, Module } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { AuthUserContext } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';

function kpi(id: string, label: string, value: number, hint?: string) {
  return {
    id,
    label,
    value,
    formattedValue: Number.isInteger(value)
      ? value.toLocaleString('en-PK')
      : value.toLocaleString('en-PK', { maximumFractionDigits: 1 }),
    hint,
  };
}

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @RequirePermissions('dashboard:view')
  async root(@CurrentUser() user: AuthUserContext) {
    return this.buildPayload(user);
  }

  @Get('summary')
  @RequirePermissions('dashboard:view')
  async summary() {
    const payload = await this.buildPayload({
      id: 'system',
      role: 'owner',
    } as AuthUserContext);
    return {
      tender: payload.sections.find((s) => s.id === 'tender')?.kpis ?? [],
      stock: payload.sections.find((s) => s.id === 'stock')?.kpis ?? [],
      delivery: payload.sections.find((s) => s.id === 'delivery')?.kpis ?? [],
    };
  }

  private async buildPayload(user: AuthUserContext) {
    const [
      totalTenders,
      newTenders,
      applied,
      underProcess,
      accepted,
      rejected,
      awarded,
      pendingDecision,
      upcomingDeadlines,
      products,
      inventory,
      inTransit,
      lowStock,
      outOfStock,
      totalDeliveries,
      pendingDeliveries,
      inProcessDeliveries,
      partialDeliveries,
      completedDeliveries,
      delayedDeliveries,
      returnedDeliveries,
      audit,
    ] = await Promise.all([
      this.prisma.tender.count(),
      this.prisma.tender.count({ where: { status: { in: ['NEW', 'DRAFT'] } } }),
      this.prisma.tender.count({ where: { status: { in: ['APPLIED', 'SUBMITTED', 'PREPARING'] } } }),
      this.prisma.tender.count({
        where: {
          status: {
            in: ['UNDER_EVALUATION', 'TECHNICAL_EVALUATION', 'FINANCIAL_EVALUATION', 'COMPLIANCE_REVIEW'],
          },
        },
      }),
      this.prisma.tender.count({ where: { status: 'ACCEPTED' } }),
      this.prisma.tender.count({ where: { status: { in: ['REJECTED', 'NON_AWARDED', 'LOST'] } } }),
      this.prisma.tender.count({ where: { status: { in: ['AWARDED', 'PARTIALLY_AWARDED'] } } }),
      this.prisma.tender.count({ where: { status: { in: ['PENDING_DECISION', 'SUBMITTED'] } } }),
      this.prisma.tender.findMany({
        where: { submissionDeadline: { gte: new Date() } },
        orderBy: { submissionDeadline: 'asc' },
        take: 6,
      }),
      this.prisma.product.count(),
      this.prisma.inventoryBalance.aggregate({
        _sum: { available: true, reserved: true, damaged: true, onHand: true },
      }),
      this.prisma.importShipment.count({
        where: {
          status: {
            in: [
              'ORDERED',
              'SHIPPED',
              'IN_TRANSIT',
              'ARRIVED_AT_PORT',
              'UNDER_CUSTOMS_CLEARANCE',
              'CUSTOMS_CLEARED',
            ],
          },
        },
      }),
      this.prisma.inventoryBalance.count({ where: { available: { lt: 50 } } }),
      this.prisma.inventoryBalance.count({ where: { available: { lte: 0 } } }),
      this.prisma.delivery.count(),
      this.prisma.delivery.count({
        where: { status: { in: ['DRAFT', 'PENDING', 'ASSIGNED', 'PICKING', 'READY', 'READY_FOR_DISPATCH'] } },
      }),
      this.prisma.delivery.count({
        where: { status: { in: ['DISPATCHED', 'IN_TRANSIT'] } },
      }),
      this.prisma.delivery.count({
        where: { status: { in: ['PARTIAL', 'PARTIALLY_DELIVERED'] } },
      }),
      this.prisma.delivery.count({
        where: { status: { in: ['DELIVERED', 'COMPLETED'] } },
      }),
      this.prisma.delivery.count({ where: { status: 'DELAYED' } }),
      this.prisma.delivery.count({ where: { status: 'RETURNED' } }),
      this.prisma.auditEvent.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { actor: true },
      }),
    ]);

    const sum = (v: { toString(): string } | null | undefined) => (v != null ? Number(v) : 0);

    return {
      role: user.role,
      generatedAt: new Date().toISOString(),
      summary:
        'Central overview of procurement, tenders, stock, and deliveries across Saru International.',
      filters: { period: 'month' },
      sections: [
        {
          id: 'tender',
          title: 'Tender dashboard',
          description: 'Participation, evaluation, award, and deadline status across all tenders.',
          kpis: [
            kpi('total-tenders', 'Total tenders', totalTenders),
            kpi('new-tenders', 'New tenders', newTenders),
            kpi('applied', 'Applied tenders', applied),
            kpi('under-process', 'Under-process', underProcess),
            kpi('accepted', 'Accepted', accepted),
            kpi('rejected', 'Rejected', rejected),
            kpi('awarded', 'Awarded', awarded),
            kpi('non-awarded', 'Non-awarded', rejected),
            kpi('pending-decision', 'Pending decisions', pendingDecision),
            kpi('upcoming-deadlines', 'Upcoming deadlines', upcomingDeadlines.length),
          ],
        },
        {
          id: 'stock',
          title: 'Stock dashboard',
          description: 'Registered products, availability, transit, and exception stock.',
          kpis: [
            kpi('products', 'Registered products', products),
            kpi('available', 'Available stock', sum(inventory._sum.available)),
            kpi('on-hand', 'Stock in hand', sum(inventory._sum.onHand)),
            kpi('in-transit', 'Stock in transit', inTransit),
            kpi('reserved', 'Reserved stock', sum(inventory._sum.reserved)),
            kpi('low-stock', 'Low-stock alerts', lowStock, 'Available < 50'),
            kpi('out-of-stock', 'Out of stock', outOfStock),
            kpi('damaged', 'Damaged stock', sum(inventory._sum.damaged)),
            kpi('expired', 'Expired products', 0),
          ],
        },
        {
          id: 'delivery',
          title: 'Delivery dashboard',
          description: 'Outbound supply and delivery performance after purchase order fulfilment.',
          kpis: [
            kpi('total-deliveries', 'Total deliveries', totalDeliveries),
            kpi('pending', 'Pending deliveries', pendingDeliveries),
            kpi('in-process', 'In-process', inProcessDeliveries),
            kpi('partial', 'Partially delivered', partialDeliveries),
            kpi('completed', 'Completed', completedDeliveries),
            kpi('delayed', 'Delayed', delayedDeliveries),
            kpi('returned', 'Returned', returnedDeliveries),
          ],
        },
      ],
      upcomingDeadlines: upcomingDeadlines.map((t) => ({
        id: t.id,
        title: t.title,
        reference: t.reference,
        dueDate: t.submissionDeadline?.toISOString() ?? new Date().toISOString(),
        type: 'tender',
        severity: 'high' as const,
      })),
      recentActivity: audit.map((e) => ({
        id: e.id,
        actor: e.actor?.displayName ?? e.actor?.email ?? 'system',
        action: e.action,
        timestamp: e.createdAt.toISOString(),
        module: e.module,
        result: e.outcome,
        details: e.reference ?? undefined,
      })),
    };
  }
}

@Module({ controllers: [DashboardController] })
export class DashboardModule {}
