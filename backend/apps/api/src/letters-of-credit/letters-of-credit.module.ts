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
import { LetterOfCreditStatus } from '@saru/database';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { AuthUserContext } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { NumberSequenceService } from '../numbering/number-sequence.service';
import { AppError, ErrorCodes } from '../common/errors/app-error';
import { normalizePage, toPaginated } from '../common/pagination/paginate';

@ApiTags('letters-of-credit')
@ApiBearerAuth()
@Controller('letters-of-credit')
class LettersOfCreditController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly numbers: NumberSequenceService,
  ) {}

  @Get()
  @RequirePermissions('letters_of_credit:view')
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
      ? { status: status.toUpperCase() as LetterOfCreditStatus }
      : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.letterOfCredit.findMany({
        where,
        skip: p.skip,
        take: p.take,
        orderBy: { createdAt: 'desc' },
        include: {
          purchaseOrder: { select: { number: true } },
          supplier: { select: { name: true } },
          shipment: { select: { reference: true } },
        },
      }),
      this.prisma.letterOfCredit.count({ where }),
    ]);
    return toPaginated(
      rows.map((r) => ({
        ...r,
        status: r.status.toLowerCase(),
        amount: Number(r.amount),
      })),
      total,
      p.page,
      p.pageSize,
    );
  }

  @Post()
  @RequirePermissions('letters_of_credit:create')
  async create(@Body() body: any, @CurrentUser() user: AuthUserContext) {
    const reference = body.reference ?? (await this.numbers.next('LC'));
    return this.prisma.letterOfCredit.create({
      data: {
        reference,
        bankName: body.bankName,
        issueDate: body.issueDate ? new Date(body.issueDate) : undefined,
        expiryDate: body.expiryDate ? new Date(body.expiryDate) : undefined,
        amount: body.amount,
        currency: body.currency ?? 'USD',
        beneficiary: body.beneficiary,
        purchaseOrderId: body.purchaseOrderId,
        shipmentId: body.shipmentId,
        supplierId: body.supplierId,
        requiredDocuments: body.requiredDocuments,
        paymentStatus: body.paymentStatus,
        status: LetterOfCreditStatus.DRAFT,
        notes: body.notes,
        createdBy: user.id,
      },
    });
  }

  @Get(':id')
  @RequirePermissions('letters_of_credit:view')
  async get(@Param('id') id: string) {
    const row = await this.prisma.letterOfCredit.findUnique({
      where: { id },
      include: { purchaseOrder: true, supplier: true, shipment: true },
    });
    if (!row) throw new AppError(ErrorCodes.NOT_FOUND, 'Letter of credit not found', 404);
    return row;
  }

  @Patch(':id')
  @RequirePermissions('letters_of_credit:edit_draft')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.prisma.letterOfCredit.update({
      where: { id },
      data: {
        bankName: body.bankName,
        beneficiary: body.beneficiary,
        amount: body.amount,
        issueDate: body.issueDate ? new Date(body.issueDate) : undefined,
        expiryDate: body.expiryDate ? new Date(body.expiryDate) : undefined,
        requiredDocuments: body.requiredDocuments,
        paymentStatus: body.paymentStatus,
        notes: body.notes,
        status: body.status ? body.status.toUpperCase() : undefined,
        version: { increment: 1 },
      },
    });
  }

  @Post(':id/submit')
  @RequirePermissions('letters_of_credit:submit')
  async submit(@Param('id') id: string) {
    return this.prisma.letterOfCredit.update({
      where: { id },
      data: { status: LetterOfCreditStatus.PENDING_APPROVAL, version: { increment: 1 } },
    });
  }

  @Post(':id/activate')
  @RequirePermissions('letters_of_credit:approve')
  async activate(@Param('id') id: string) {
    return this.prisma.letterOfCredit.update({
      where: { id },
      data: { status: LetterOfCreditStatus.ACTIVE, version: { increment: 1 } },
    });
  }
}

@Module({ controllers: [LettersOfCreditController] })
export class LettersOfCreditModule {}
