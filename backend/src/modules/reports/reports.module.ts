import { Controller, Get, Header, UseGuards, Injectable, Module } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles, RequirePermissions } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const [policiesByStatus, claimsByStatus, revenue] = await Promise.all([
      this.prisma.policy.groupBy({ by: ['status'], _count: { id: true } }),
      this.prisma.claim.groupBy({ by: ['status'], _count: { id: true } }),
      this.prisma.payment.aggregate({ where: { status: 'CAPTURED' }, _sum: { amount: true } }),
    ]);
    return {
      policiesByStatus,
      claimsByStatus,
      totalCapturedRevenue: Number(revenue._sum.amount ?? 0),
    };
  }

  async policiesCsv() {
    const rows = await this.prisma.policy.findMany({ orderBy: { createdAt: 'desc' }, take: 500 });
    const safe = (v: unknown) => {
      const s = String(v ?? '');
      const f = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${f.replace(/"/g, '""')}"`;
    };
    return [
      ['policyNumber', 'status', 'insuredObject', 'totalPremium', 'expiryDate'].map(safe).join(','),
      ...rows.map((r) => [r.policyNumber, r.status, r.insuredObject, r.totalPremium.toString(), r.expiryDate.toISOString()].map(safe).join(',')),
    ].join('\r\n');
  }
}

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'FINANCE_EXECUTIVE', 'INSURANCE_MANAGER', 'OPERATIONS_MANAGER')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('summary')
  summary() {
    return this.reports.summary();
  }

  @Get('policies.csv')
  @RequirePermissions('reports:export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="policies.csv"')
  csv() {
    return this.reports.policiesCsv();
  }
}

@Module({ imports: [AuthModule], controllers: [ReportsController], providers: [ReportsService] })
export class ReportsModule {}
