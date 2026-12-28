import { Controller, Get, Post, Param, Body, UseGuards, Injectable, Module, NotFoundException } from '@nestjs/common';
import { IsNumber, Min } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class CreateRenewalDto {
  @IsNumber() @Min(1) renewalPremium!: number;
}

@Injectable()
export class RenewalsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.renewal.findMany({
      include: { policy: { include: { customer: true, product: true } } },
      orderBy: { previousExpiry: 'asc' },
      take: 100,
    });
  }

  async findById(id: string) {
    const r = await this.prisma.renewal.findUnique({
      where: { id },
      include: { policy: { include: { customer: true, product: true } } },
    });
    if (!r) throw new NotFoundException('Renewal not found.');
    return r;
  }

  async confirmRenewal(id: string, confirmedByInsurer: boolean) {
    await this.findById(id);
    if (!confirmedByInsurer) {
      return this.prisma.renewal.update({
        where: { id },
        data: { status: 'AWAITING_INSURER_CONFIRMATION' },
      });
    }
    return this.prisma.renewal.update({
      where: { id },
      data: { status: 'CONFIRMED' },
    });
  }

  async scheduleForPolicy(policyId: string, dto: CreateRenewalDto) {
    const policy = await this.prisma.policy.findUnique({ where: { id: policyId } });
    if (!policy) throw new NotFoundException('Policy not found.');
    const proposedExpiry = new Date(policy.expiryDate);
    proposedExpiry.setFullYear(proposedExpiry.getFullYear() + 1);
    return this.prisma.renewal.create({
      data: {
        policyId,
        previousExpiry: policy.expiryDate,
        proposedExpiry,
        renewalPremium: dto.renewalPremium,
        status: 'PENDING',
      },
    });
  }
}

@ApiTags('renewals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'INSURANCE_MANAGER', 'OPERATIONS_MANAGER', 'SALES_EXECUTIVE')
@Controller('renewals')
export class RenewalsController {
  constructor(private readonly renewals: RenewalsService) {}

  @Get()
  list() {
    return this.renewals.list();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.renewals.findById(id);
  }

  @Post(':id/confirm')
  confirm(@Param('id') id: string, @Body() body: { confirmedByInsurer?: boolean }) {
    return this.renewals.confirmRenewal(id, Boolean(body.confirmedByInsurer));
  }

  @Post('policy/:policyId')
  schedule(@Param('policyId') policyId: string, @Body() dto: CreateRenewalDto) {
    return this.renewals.scheduleForPolicy(policyId, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [RenewalsController], providers: [RenewalsService] })
export class RenewalsModule {}
