import { Controller, Get, Post, Patch, Param, Body, UseGuards, Injectable, Module, NotFoundException } from '@nestjs/common';
import { CommissionStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles, RequirePermissions } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class UpdateCommissionDto {
  @IsEnum(CommissionStatus) status!: CommissionStatus;
}

@Injectable()
export class CommissionsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.commission.findMany({
      include: { agent: true, policy: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async calculateForPolicy(policyId: string) {
    const policy = await this.prisma.policy.findUnique({ where: { id: policyId }, include: { agent: true } });
    if (!policy || !policy.agent) throw new NotFoundException('Policy or assigned agent not found.');
    const rate = Number(policy.agent.commissionRatePct);
    const base = Number(policy.basePremium);
    const amount = Math.round((base * rate) / 100);
    return this.prisma.commission.upsert({
      where: { agentId_policyId: { agentId: policy.agent.id, policyId: policy.id } },
      update: { baseAmount: base, ratePct: rate, amount },
      create: { agentId: policy.agent.id, policyId: policy.id, baseAmount: base, ratePct: rate, amount, status: 'PENDING' },
    });
  }

  async updateStatus(id: string, dto: UpdateCommissionDto) {
    return this.prisma.commission.update({
      where: { id },
      data: { status: dto.status, paidAt: dto.status === 'PAID' ? new Date() : null },
    });
  }
}

@ApiTags('commissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('commissions')
export class CommissionsController {
  constructor(private readonly commissions: CommissionsService) {}

  @Get()
  @Roles('ADMIN', 'FINANCE_EXECUTIVE', 'OPERATIONS_MANAGER', 'AGENT')
  list() {
    return this.commissions.list();
  }

  @Post('policy/:policyId/calculate')
  @Roles('ADMIN', 'FINANCE_EXECUTIVE')
  calculate(@Param('policyId') policyId: string) {
    return this.commissions.calculateForPolicy(policyId);
  }

  @Patch(':id/status')
  @Roles('ADMIN', 'FINANCE_EXECUTIVE')
  @RequirePermissions('commissions:approve')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateCommissionDto) {
    return this.commissions.updateStatus(id, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [CommissionsController], providers: [CommissionsService] })
export class CommissionsModule {}
