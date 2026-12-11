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
import { SecurityInstrumentStatus, SecurityInstrumentType } from '@saru/database';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { AuthUserContext } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { NumberSequenceService } from '../numbering/number-sequence.service';
import { AppError, ErrorCodes } from '../common/errors/app-error';
import { normalizePage, toPaginated } from '../common/pagination/paginate';

@ApiTags('cdr')
@ApiBearerAuth()
@Controller('cdr')
class CdrController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly numbers: NumberSequenceService,
  ) {}

  @Get()
  @RequirePermissions('cdr:view')
  async list(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
  ) {
    const p = normalizePage({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
    });
    const where = {
      type: SecurityInstrumentType.CDR,
      ...(status ? { status: status.toUpperCase() as SecurityInstrumentStatus } : {}),
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.securityInstrument.findMany({
        where,
        skip: p.skip,
        take: p.take,
        orderBy: { createdAt: 'desc' },
        include: { tender: { select: { reference: true, title: true } } },
      }),
      this.prisma.securityInstrument.count({ where }),
    ]);
    return toPaginated(
      rows.map((r) => ({
        ...r,
        status: r.status.toLowerCase(),
        amount: Number(r.amount),
        refundAmount: r.refundAmount != null ? Number(r.refundAmount) : null,
      })),
      total,
      p.page,
      p.pageSize,
    );
  }

  @Get('reports/summary')
  @RequirePermissions('cdr:view')
  async summary() {
    const rows = await this.prisma.securityInstrument.groupBy({
      by: ['status'],
      where: { type: SecurityInstrumentType.CDR },
      _count: { _all: true },
    });
    return {
      data: rows.map((r) => ({ status: r.status.toLowerCase(), count: r._count._all })),
    };
  }

  @Post()
  @RequirePermissions('cdr:create')
  async create(@Body() body: any, @CurrentUser() user: AuthUserContext) {
    const reference = body.reference ?? (await this.numbers.next('CDR'));
    return this.prisma.securityInstrument.create({
      data: {
        reference,
        type: SecurityInstrumentType.CDR,
        tenderId: body.tenderId,
        issuingBank: body.issuingBank ?? body.bankName,
        branchName: body.branchName,
        amount: body.amount,
        currency: body.currency ?? 'PKR',
        beneficiary: body.beneficiary,
        issuingCompany: body.issuingCompany,
        issueDate: body.issueDate ? new Date(body.issueDate) : undefined,
        expiryDate: body.expiryDate ? new Date(body.expiryDate) : undefined,
        notes: body.notes ?? body.remarks,
        status: SecurityInstrumentStatus.DRAFT,
        createdBy: user.id,
      },
    });
  }

  @Get(':id')
  @RequirePermissions('cdr:view')
  async get(@Param('id') id: string) {
    const row = await this.prisma.securityInstrument.findUnique({
      where: { id },
      include: { events: true, tender: true },
    });
    if (!row || row.type !== SecurityInstrumentType.CDR) {
      throw new AppError(ErrorCodes.NOT_FOUND, 'CDR not found', 404);
    }
    return row;
  }

  @Patch(':id')
  @RequirePermissions('cdr:edit_draft')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.prisma.securityInstrument.update({
      where: { id },
      data: {
        issuingBank: body.issuingBank ?? body.bankName,
        branchName: body.branchName,
        amount: body.amount,
        beneficiary: body.beneficiary,
        issuingCompany: body.issuingCompany,
        issueDate: body.issueDate ? new Date(body.issueDate) : undefined,
        expiryDate: body.expiryDate ? new Date(body.expiryDate) : undefined,
        notes: body.notes ?? body.remarks,
        status: body.status ? body.status.toUpperCase() : undefined,
        version: { increment: 1 },
      },
    });
  }

  @Post(':id/submit')
  @RequirePermissions('cdr:submit')
  async submit(@Param('id') id: string, @CurrentUser() user: AuthUserContext) {
    return this.transition(id, SecurityInstrumentStatus.SUBMITTED, user.id, 'CDR submitted');
  }

  @Post(':id/verify')
  @RequirePermissions('cdr:approve')
  async verify(@Param('id') id: string, @CurrentUser() user: AuthUserContext) {
    return this.transition(id, SecurityInstrumentStatus.VERIFIED, user.id, 'CDR verified');
  }

  @Post(':id/request-refund')
  @RequirePermissions('cdr:submit')
  async requestRefund(
    @Param('id') id: string,
    @Body() body: { amount?: number; remarks?: string },
    @CurrentUser() user: AuthUserContext,
  ) {
    await this.prisma.securityInstrument.update({
      where: { id },
      data: {
        refundStatus: 'PENDING',
        refundAmount: body.amount,
        refundRemarks: body.remarks,
        releaseRequestedAt: new Date(),
        version: { increment: 1 },
      },
    });
    return this.transition(id, SecurityInstrumentStatus.RELEASE_REQUESTED, user.id, body.remarks);
  }

  @Post(':id/confirm-refund')
  @RequirePermissions('cdr:approve')
  async confirmRefund(
    @Param('id') id: string,
    @Body() body: { amount?: number; bankConfirmation?: string; remarks?: string },
    @CurrentUser() user: AuthUserContext,
  ) {
    await this.prisma.securityInstrument.update({
      where: { id },
      data: {
        refundStatus: 'PROCESSED',
        refundAmount: body.amount,
        refundDate: new Date(),
        bankConfirmation: body.bankConfirmation,
        refundRemarks: body.remarks,
        releasedAt: new Date(),
        version: { increment: 1 },
      },
    });
    return this.transition(id, SecurityInstrumentStatus.REFUNDED, user.id, body.remarks);
  }

  private async transition(
    id: string,
    to: SecurityInstrumentStatus,
    actorId: string,
    note?: string,
  ) {
    const row = await this.prisma.securityInstrument.findUnique({ where: { id } });
    if (!row || row.type !== SecurityInstrumentType.CDR) {
      throw new AppError(ErrorCodes.NOT_FOUND, 'CDR not found', 404);
    }
    await this.prisma.$transaction([
      this.prisma.securityInstrumentEvent.create({
        data: { instrumentId: id, fromStatus: row.status, toStatus: to, note, actorId },
      }),
      this.prisma.securityInstrument.update({
        where: { id },
        data: { status: to, version: { increment: 1 } },
      }),
    ]);
    return this.get(id);
  }
}

@Module({ controllers: [CdrController] })
export class CdrModule {}
