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
import { ExpenseCategory, ExpenseStatus } from '@saru/database';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { AuthUserContext } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { NumberSequenceService } from '../numbering/number-sequence.service';
import { AppError, ErrorCodes } from '../common/errors/app-error';
import { normalizePage, toPaginated } from '../common/pagination/paginate';

@ApiTags('expenses')
@ApiBearerAuth()
@Controller('expenses')
class ExpensesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly numbers: NumberSequenceService,
  ) {}

  @Get()
  @RequirePermissions('expenses:view')
  async list(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('category') category?: string,
  ) {
    const p = normalizePage({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    const where = {
      ...(status ? { status: status.toUpperCase() as ExpenseStatus } : {}),
      ...(category ? { category: category.toUpperCase() as ExpenseCategory } : {}),
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.expense.findMany({
        where,
        skip: p.skip,
        take: p.take,
        orderBy: { expenseDate: 'desc' },
        include: {
          tender: { select: { reference: true } },
          purchaseOrder: { select: { number: true } },
          supplier: { select: { name: true } },
        },
      }),
      this.prisma.expense.count({ where }),
    ]);
    return toPaginated(
      rows.map((r) => ({
        ...r,
        status: r.status.toLowerCase(),
        category: r.category.toLowerCase(),
        amount: Number(r.amount),
        taxAmount: Number(r.taxAmount),
      })),
      total,
      p.page,
      p.pageSize,
    );
  }

  @Get('reports/summary')
  @RequirePermissions('expenses:view')
  async summary() {
    const byCategory = await this.prisma.expense.groupBy({
      by: ['category'],
      _sum: { amount: true },
      _count: { _all: true },
    });
    return {
      data: byCategory.map((r) => ({
        category: r.category.toLowerCase(),
        count: r._count._all,
        amount: Number(r._sum.amount ?? 0),
      })),
    };
  }

  @Post()
  @RequirePermissions('expenses:create')
  async create(@Body() body: any, @CurrentUser() user: AuthUserContext) {
    const reference = body.reference ?? (await this.numbers.next('EXPENSE'));
    return this.prisma.expense.create({
      data: {
        reference,
        category: (body.category ?? 'OTHER').toUpperCase(),
        description: body.description,
        tenderId: body.tenderId,
        purchaseOrderId: body.purchaseOrderId,
        supplierId: body.supplierId,
        expenseDate: body.expenseDate ? new Date(body.expenseDate) : new Date(),
        amount: body.amount,
        taxAmount: body.taxAmount ?? 0,
        currency: body.currency ?? 'PKR',
        paymentMethod: body.paymentMethod,
        paymentReference: body.paymentReference,
        status: ExpenseStatus.DRAFT,
        remarks: body.remarks,
        createdBy: user.id,
      },
    });
  }

  @Get(':id')
  @RequirePermissions('expenses:view')
  async get(@Param('id') id: string) {
    const row = await this.prisma.expense.findUnique({
      where: { id },
      include: { tender: true, purchaseOrder: true, supplier: true },
    });
    if (!row) throw new AppError(ErrorCodes.NOT_FOUND, 'Expense not found', 404);
    return row;
  }

  @Patch(':id')
  @RequirePermissions('expenses:edit_draft')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.prisma.expense.update({
      where: { id },
      data: {
        description: body.description,
        amount: body.amount,
        taxAmount: body.taxAmount,
        paymentMethod: body.paymentMethod,
        paymentReference: body.paymentReference,
        remarks: body.remarks,
        category: body.category ? body.category.toUpperCase() : undefined,
        status: body.status ? body.status.toUpperCase() : undefined,
        version: { increment: 1 },
      },
    });
  }

  @Post(':id/submit')
  @RequirePermissions('expenses:submit')
  async submit(@Param('id') id: string) {
    return this.prisma.expense.update({
      where: { id },
      data: { status: ExpenseStatus.PENDING_APPROVAL, version: { increment: 1 } },
    });
  }

  @Post(':id/approve')
  @RequirePermissions('expenses:approve')
  async approve(@Param('id') id: string) {
    return this.prisma.expense.update({
      where: { id },
      data: { status: ExpenseStatus.APPROVED, version: { increment: 1 } },
    });
  }

  @Post(':id/mark-paid')
  @RequirePermissions('expenses:finalize')
  async markPaid(@Param('id') id: string) {
    return this.prisma.expense.update({
      where: { id },
      data: { status: ExpenseStatus.PAID, version: { increment: 1 } },
    });
  }
}

@Module({ controllers: [ExpensesController] })
export class ExpensesModule {}
