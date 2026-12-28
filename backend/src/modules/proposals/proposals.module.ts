import { Controller, Get, Post, Patch, Param, Body, UseGuards, Injectable, Module, NotFoundException, BadRequestException } from '@nestjs/common';
import { ProposalStatus } from '@prisma/client';
import { IsString, IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class CreateProposalDto {
  @IsString() quoteId!: string;
  @IsString() customerId!: string;
  @IsString() nomineeName!: string;
  @IsString() nomineeRel!: string;
  @IsBoolean() declarationOk!: boolean;
}

class UpdateProposalStatusDto {
  @IsEnum(ProposalStatus) status!: ProposalStatus;
  @IsString() @IsOptional() reviewerNotes?: string;
}

@Injectable()
export class ProposalsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.proposal.findMany({
      include: { quote: { include: { product: true } }, customer: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async create(dto: CreateProposalDto) {
    if (!dto.declarationOk) throw new BadRequestException('Customer declaration must be accepted.');
    const quote = await this.prisma.quote.findUnique({ where: { id: dto.quoteId } });
    if (!quote || quote.expiresAt < new Date()) throw new BadRequestException('Quote invalid or expired.');

    const proposalRef = `PR-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    return this.prisma.proposal.create({
      data: {
        proposalRef,
        quoteId: dto.quoteId,
        customerId: dto.customerId,
        nomineeName: dto.nomineeName,
        nomineeRel: dto.nomineeRel,
        declarationOk: true,
        status: 'SUBMITTED',
      },
    });
  }

  async findById(id: string) {
    const p = await this.prisma.proposal.findUnique({
      where: { id },
      include: { quote: { include: { product: { include: { insurer: true } } } }, customer: true },
    });
    if (!p) throw new NotFoundException('Proposal not found.');
    return p;
  }

  async submitProposal(id: string) {
    const p = await this.findById(id);
    if (!p.declarationOk) {
      throw new BadRequestException('Customer declaration must be accepted before submission.');
    }
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.proposal.update({
        where: { id },
        data: { status: 'UNDER_REVIEW' },
      });
      await tx.proposalSnapshot.create({
        data: {
          proposalId: id,
          version: 1,
          immutableState: { ...p },
        },
      });
      await tx.underwritingRecord.create({
        data: { proposalId: id, status: 'PENDING' },
      });
      await tx.consentRecord.create({
        data: {
          entityType: 'proposal',
          entityId: id,
          consentVersion: '2026.1',
          granted: true,
        },
      });
      await tx.outboxEvent.create({
        data: { topic: 'proposal.submitted', aggregateId: id, payload: { proposalRef: p.proposalRef } },
      });
      return updated;
    });
  }

  async patchDraft(id: string, dto: { nomineeName?: string; nomineeRel?: string; declarationOk?: boolean }) {
    await this.findById(id);
    return this.prisma.proposal.update({ where: { id }, data: dto });
  }

  async getStatus(id: string) {
    const p = await this.findById(id);
    const underwriting = await this.prisma.underwritingRecord.findFirst({
      where: { proposalId: id },
      orderBy: { createdAt: 'desc' },
    });
    return {
      proposalRef: p.proposalRef,
      status: p.status,
      underwritingStatus: underwriting?.status ?? 'NOT_STARTED',
      updatedAt: p.updatedAt,
    };
  }

  async updateStatus(id: string, dto: UpdateProposalStatusDto) {
    const p = await this.prisma.proposal.findUnique({ where: { id } });
    if (!p) throw new NotFoundException('Proposal not found.');
    return this.prisma.proposal.update({ where: { id }, data: dto });
  }
}

@ApiTags('proposals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('proposals')
export class ProposalsController {
  constructor(private readonly proposals: ProposalsService) {}

  @Get()
  @Roles('ADMIN', 'UNDERWRITER', 'INSURANCE_MANAGER', 'SALES_EXECUTIVE')
  list() {
    return this.proposals.list();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.proposals.findById(id);
  }

  @Get(':id/status')
  status(@Param('id') id: string) {
    return this.proposals.getStatus(id);
  }

  @Patch(':id')
  patch(@Param('id') id: string, @Body() dto: { nomineeName?: string; nomineeRel?: string; declarationOk?: boolean }) {
    return this.proposals.patchDraft(id, dto);
  }

  @Post()
  create(@Body() dto: CreateProposalDto) {
    return this.proposals.create(dto);
  }

  @Post(':id/submit')
  submit(@Param('id') id: string) {
    return this.proposals.submitProposal(id);
  }

  @Patch(':id/status')
  @Roles('ADMIN', 'UNDERWRITER', 'INSURANCE_MANAGER')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateProposalStatusDto) {
    return this.proposals.updateStatus(id, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [ProposalsController], providers: [ProposalsService] })
export class ProposalsModule {}
