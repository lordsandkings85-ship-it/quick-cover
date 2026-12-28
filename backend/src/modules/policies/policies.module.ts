import { Controller, Get, Post, Patch, Param, Body, Req, UseGuards, Injectable, Module, NotFoundException, BadRequestException } from '@nestjs/common';
import { PolicyStatus } from '@prisma/client';
import { IsString, IsBoolean, IsOptional } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles, RequirePermissions } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class IssueConfirmedPolicyDto {
  @IsString() proposalId!: string;
  @IsString() insurerPolicyRef!: string;
  @IsString() insuredObject!: string;
  @IsString() sumInsuredLabel!: string;
  @IsBoolean() confirmedByInsurer!: boolean;
}

class UpdatePolicyDto {
  @IsBoolean() @IsOptional() autoPayEnabled?: boolean;
  @IsString() @IsOptional() status?: PolicyStatus;
}

@Injectable()
export class PoliciesService {
  constructor(private readonly prisma: PrismaService) {}

  list(customerId?: string) {
    return this.prisma.policy.findMany({
      where: customerId ? { customerId } : {},
      include: { product: true, insurer: true, customer: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async issueConfirmed(dto: IssueConfirmedPolicyDto, actorUserId: string) {
    if (!dto.confirmedByInsurer || !dto.insurerPolicyRef) {
      throw new BadRequestException('Policies can only be marked issued after confirmed insurer binding.');
    }
    const proposal = await this.prisma.proposal.findUnique({
      where: { id: dto.proposalId },
      include: { quote: { include: { product: true } } },
    });
    if (!proposal) throw new NotFoundException('Proposal not found.');

    const startDate = new Date();
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    const policyNumber = `QC-${proposal.quote.product.category.slice(0, 3)}-${randomBytes(3).toString('hex').toUpperCase()}`;

    return this.prisma.$transaction(async (tx) => {
      const policy = await tx.policy.create({
        data: {
          policyNumber,
          insurerPolicyRef: dto.insurerPolicyRef,
          proposalId: proposal.id,
          customerId: proposal.customerId,
          insurerId: proposal.quote.product.insurerId,
          productId: proposal.quote.productId,
          agentId: proposal.agentId,
          insuredObject: dto.insuredObject,
          sumInsuredLabel: dto.sumInsuredLabel,
          basePremium: proposal.quote.basePremium,
          gstAmount: proposal.quote.gstAmount,
          totalPremium: proposal.quote.totalPremium,
          startDate,
          expiryDate,
          status: 'ACTIVE',
          issuedAt: new Date(),
        },
      });
      await tx.proposal.update({ where: { id: proposal.id }, data: { status: 'ISSUED' } });
      await tx.auditLog.create({
        data: { actorUserId, action: 'POLICY_ISSUED', entity: 'policies', entityId: policy.id },
      });
      return policy;
    });
  }

  async findById(id: string) {
    const p = await this.prisma.policy.findUnique({
      where: { id },
      include: { product: true, insurer: true, customer: true, renewals: true },
    });
    if (!p) throw new NotFoundException('Policy not found.');
    return p;
  }

  async listDocuments(id: string) {
    const policy = await this.findById(id);
    if (!policy.scheduleDocId) return [];
    const doc = await this.prisma.document.findUnique({ where: { id: policy.scheduleDocId } });
    return doc ? [doc] : [];
  }

  async requestRenewal(id: string, actorUserId: string) {
    const policy = await this.findById(id);
    const proposedExpiry = new Date(policy.expiryDate);
    proposedExpiry.setFullYear(proposedExpiry.getFullYear() + 1);
    const renewal = await this.prisma.renewal.create({
      data: {
        policyId: policy.id,
        previousExpiry: policy.expiryDate,
        proposedExpiry,
        renewalPremium: policy.totalPremium,
        status: 'PENDING',
      },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId, action: 'RENEWAL_REQUESTED', entity: 'renewals', entityId: renewal.id },
    });
    return renewal;
  }

  async update(id: string, dto: UpdatePolicyDto) {
    const p = await this.prisma.policy.findUnique({ where: { id } });
    if (!p) throw new NotFoundException('Policy not found.');
    return this.prisma.policy.update({ where: { id }, data: dto });
  }
}

@ApiTags('policies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('policies')
export class PoliciesController {
  constructor(private readonly policies: PoliciesService) {}

  @Get()
  list() {
    return this.policies.list();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.policies.findById(id);
  }

  @Get(':id/documents')
  documents(@Param('id') id: string) {
    return this.policies.listDocuments(id);
  }

  @Post(':id/renewal')
  renewal(@Param('id') id: string, @Req() req: any) {
    return this.policies.requestRenewal(id, req.user.sub);
  }

  @Post('issue')
  @Roles('ADMIN', 'UNDERWRITER', 'INSURANCE_MANAGER')
  @RequirePermissions('policies:issue')
  issue(@Body() dto: IssueConfirmedPolicyDto, @Req() req: any) {
    return this.policies.issueConfirmed(dto, req.user.sub);
  }

  @Patch(':id')
  @Roles('ADMIN', 'INSURANCE_MANAGER', 'CUSTOMER_SUPPORT')
  update(@Param('id') id: string, @Body() dto: UpdatePolicyDto) {
    return this.policies.update(id, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [PoliciesController], providers: [PoliciesService] })
export class PoliciesModule {}
