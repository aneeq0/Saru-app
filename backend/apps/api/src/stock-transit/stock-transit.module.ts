import {
  Body,
  Controller,
  Get,
  Module,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ShipmentStatus } from '@saru/database';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { AppError, ErrorCodes } from '../common/errors/app-error';
import { normalizePage, toPaginated } from '../common/pagination/paginate';

@ApiTags('stock-transit')
@ApiBearerAuth()
@Controller('stock-transit')
class StockTransitController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @RequirePermissions('stock_transit:view')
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
      ? { status: status.toUpperCase() as ShipmentStatus }
      : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.importShipment.findMany({
        where,
        skip: p.skip,
        take: p.take,
        orderBy: { expectedArrival: 'asc' },
        include: {
          supplier: { select: { name: true, code: true } },
          purchaseOrder: { select: { number: true } },
          lettersOfCredit: { select: { id: true, reference: true, status: true } },
        },
      }),
      this.prisma.importShipment.count({ where }),
    ]);
    return toPaginated(
      rows.map((r) => ({
        ...r,
        status: r.status.toLowerCase(),
        exchangeRate: Number(r.exchangeRate),
      })),
      total,
      p.page,
      p.pageSize,
    );
  }

  @Get('stock-in-hand')
  @RequirePermissions('stock_in_hand:view')
  async stockInHand(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const p = normalizePage({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 50,
    });
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.inventoryBalance.findMany({
        skip: p.skip,
        take: p.take,
        include: {
          warehouse: true,
          variant: { include: { product: true } },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.inventoryBalance.count(),
    ]);
    return toPaginated(
      rows.map((r) => ({
        id: r.id,
        productName: r.variant.product.name,
        sku: r.variant.sku,
        warehouse: r.warehouse.name,
        available: Number(r.available),
        reserved: Number(r.reserved),
        damaged: Number(r.damaged),
        onHand: Number(r.onHand),
        status:
          Number(r.available) <= 0
            ? 'out_of_stock'
            : Number(r.available) < 50
              ? 'low_stock'
              : 'available',
      })),
      total,
      p.page,
      p.pageSize,
    );
  }

  @Get(':id')
  @RequirePermissions('stock_transit:view')
  async get(@Param('id') id: string) {
    const row = await this.prisma.importShipment.findUnique({
      where: { id },
      include: {
        supplier: true,
        purchaseOrder: true,
        lines: { include: { product: true, variant: true } },
        lettersOfCredit: true,
        receipts: true,
        costs: true,
      },
    });
    if (!row) throw new AppError(ErrorCodes.NOT_FOUND, 'Shipment not found', 404);
    return row;
  }

  @Patch(':id')
  @RequirePermissions('stock_transit:edit_draft')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.prisma.importShipment.update({
      where: { id },
      data: {
        shippingCompany: body.shippingCompany,
        trackingNumber: body.trackingNumber,
        currentLocation: body.currentLocation,
        destinationWarehouse: body.destinationWarehouse,
        expectedArrival: body.expectedArrival ? new Date(body.expectedArrival) : undefined,
        actualArrival: body.actualArrival ? new Date(body.actualArrival) : undefined,
        status: body.status ? body.status.toUpperCase() : undefined,
        notes: body.notes,
        version: { increment: 1 },
      },
    });
  }
}

@Module({ controllers: [StockTransitController] })
export class StockTransitModule {}
