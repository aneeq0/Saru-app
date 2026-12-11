import {
  Body,
  Controller,
  Get,
  Module,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PurchaseOrderStatus } from '@saru/database';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { AuthUserContext } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { NumberSequenceService } from '../numbering/number-sequence.service';
import { AppError, ErrorCodes } from '../common/errors/app-error';
import { normalizePage, toPaginated } from '../common/pagination/paginate';

const TIMELINE_STEPS = [
  'Purchase requisition created',
  'Purchase order drafted',
  'Purchase order submitted for approval',
  'Purchase order approved',
  'Purchase order issued',
  'Purchase order sent to supplier',
  'Supplier confirmation received',
  'Products prepared',
  'Products dispatched',
  'Products received',
  'Quality and quantity inspection',
  'Invoice received',
  'Payment processed',
  'Purchase order completed',
];

@ApiTags('purchase-orders')
@ApiBearerAuth()
@Controller('purchase-orders')
class PurchaseOrdersController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly numbers: NumberSequenceService,
  ) {}

  @Get()
  @RequirePermissions('purchase_orders:view')
  async list(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
  ) {
    const p = normalizePage({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    const where = status
      ? { status: status.toUpperCase() as PurchaseOrderStatus }
      : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.purchaseOrder.findMany({
        where,
        skip: p.skip,
        take: p.take,
        orderBy: { createdAt: 'desc' },
        include: {
          supplier: { select: { id: true, name: true, code: true } },
          tender: { select: { id: true, reference: true, title: true } },
        },
      }),
      this.prisma.purchaseOrder.count({ where }),
    ]);
    return toPaginated(
      rows.map((r) => ({
        ...r,
        status: r.status.toLowerCase(),
        totalAmount: Number(r.totalAmount),
        taxAmount: Number(r.taxAmount),
      })),
      total,
      p.page,
      p.pageSize,
    );
  }

  @Get('reports/summary')
  @RequirePermissions('purchase_orders:view')
  async summary() {
    const rows = await this.prisma.purchaseOrder.groupBy({
      by: ['status'],
      _count: { _all: true },
      _sum: { totalAmount: true },
    });
    return {
      data: rows.map((r) => ({
        status: r.status.toLowerCase(),
        count: r._count._all,
        value: Number(r._sum.totalAmount ?? 0),
      })),
    };
  }

  @Post()
  @RequirePermissions('purchase_orders:create')
  async create(@Body() body: any, @CurrentUser() user: AuthUserContext) {
    const number = body.number ?? (await this.numbers.next('PO'));
    const lines = Array.isArray(body.lines) ? body.lines : [];
    const totalAmount = lines.reduce(
      (sum: number, line: any) => sum + Number(line.quantity ?? 0) * Number(line.unitPrice ?? 0),
      0,
    );
    return this.prisma.purchaseOrder.create({
      data: {
        number,
        tenderId: body.tenderId,
        supplierId: body.supplierId,
        status: PurchaseOrderStatus.DRAFT,
        paymentTerms: body.paymentTerms,
        deliveryTerms: body.deliveryTerms,
        deliveryLocation: body.deliveryLocation,
        expectedDeliveryDate: body.expectedDeliveryDate
          ? new Date(body.expectedDeliveryDate)
          : undefined,
        currency: body.currency ?? 'PKR',
        taxAmount: body.taxAmount ?? 0,
        totalAmount: body.totalAmount ?? totalAmount,
        notes: body.notes,
        createdBy: user.id,
        lines: {
          create: lines.map((line: any, index: number) => ({
            lineNo: line.lineNo ?? index + 1,
            productId: line.productId,
            productCode: line.productCode,
            productName: line.productName,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            unit: line.unit ?? 'UNIT',
            taxAmount: line.taxAmount ?? 0,
            lineTotal: Number(line.quantity) * Number(line.unitPrice),
          })),
        },
        events: {
          create: TIMELINE_STEPS.map((step, index) => ({
            step,
            sequence: index + 1,
            completedAt: index < 2 ? new Date() : undefined,
          })),
        },
      },
      include: { lines: true, events: true },
    });
  }

  @Get(':id')
  @RequirePermissions('purchase_orders:view')
  async get(@Param('id') id: string) {
    const row = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        lines: true,
        events: { orderBy: { sequence: 'asc' } },
        supplier: true,
        tender: true,
        shipments: true,
        deliveries: true,
        lettersOfCredit: true,
        expenses: true,
      },
    });
    if (!row) throw new AppError(ErrorCodes.NOT_FOUND, 'Purchase order not found', 404);
    return row;
  }

  @Patch(':id')
  @RequirePermissions('purchase_orders:edit_draft')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        paymentTerms: body.paymentTerms,
        deliveryTerms: body.deliveryTerms,
        deliveryLocation: body.deliveryLocation,
        expectedDeliveryDate: body.expectedDeliveryDate
          ? new Date(body.expectedDeliveryDate)
          : undefined,
        notes: body.notes,
        taxAmount: body.taxAmount,
        totalAmount: body.totalAmount,
        status: body.status ? body.status.toUpperCase() : undefined,
        version: { increment: 1 },
      },
    });
  }

  @Post(':id/submit')
  @RequirePermissions('purchase_orders:submit')
  async submit(@Param('id') id: string) {
    return this.setStatus(id, PurchaseOrderStatus.PENDING_APPROVAL, 3);
  }

  @Post(':id/approve')
  @RequirePermissions('purchase_orders:approve')
  async approve(@Param('id') id: string) {
    return this.setStatus(id, PurchaseOrderStatus.APPROVED, 4);
  }

  @Post(':id/issue')
  @RequirePermissions('purchase_orders:finalize')
  async issue(@Param('id') id: string) {
    await this.prisma.purchaseOrder.update({
      where: { id },
      data: { issuedAt: new Date() },
    });
    return this.setStatus(id, PurchaseOrderStatus.ISSUED, 5);
  }

  @Post(':id/reject')
  @RequirePermissions('purchase_orders:approve')
  async reject(@Param('id') id: string) {
    return this.setStatus(id, PurchaseOrderStatus.REJECTED);
  }

  @Post(':id/cancel')
  @RequirePermissions('purchase_orders:cancel')
  async cancel(@Param('id') id: string) {
    return this.setStatus(id, PurchaseOrderStatus.CANCELLED);
  }

  private async setStatus(id: string, status: PurchaseOrderStatus, completeThrough?: number) {
    const existing = await this.prisma.purchaseOrder.findUnique({ where: { id } });
    if (!existing) throw new AppError(ErrorCodes.NOT_FOUND, 'Purchase order not found', 404);
    if (completeThrough) {
      await this.prisma.purchaseOrderEvent.updateMany({
        where: { purchaseOrderId: id, sequence: { lte: completeThrough } },
        data: { completedAt: new Date() },
      });
    }
    return this.prisma.purchaseOrder.update({
      where: { id },
      data: { status, version: { increment: 1 } },
      include: { lines: true, events: { orderBy: { sequence: 'asc' } } },
    });
  }
}

@Module({ controllers: [PurchaseOrdersController] })
export class PurchaseOrdersModule {}
