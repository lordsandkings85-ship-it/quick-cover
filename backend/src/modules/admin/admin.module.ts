import { Controller, Get, Query, UseGuards, Injectable, Module } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardMetrics() {
    const [
      totalCustomers,
      activeCustomers,
      totalPolicies,
      activePolicies,
      expiredPolicies,
      pendingRenewals,
      totalClaims,
      pendingClaims,
      approvedClaims,
      successfulPayments,
      pendingPayments,
      pendingProposals,
      activeProducts,
      registeredAgents,
      premiumAgg,
    ] = await Promise.all([
      this.prisma.customer.count(),
      this.prisma.customer.count({ where: { user: { isActive: true } } }),
      this.prisma.policy.count(),
      this.prisma.policy.count({ where: { status: 'ACTIVE' } }),
      this.prisma.policy.count({ where: { status: 'EXPIRED' } }),
      this.prisma.renewal.count({ where: { status: 'PENDING' } }),
      this.prisma.claim.count(),
      this.prisma.claim.count({ where: { status: { in: ['REGISTERED', 'UNDER_REVIEW', 'DOCUMENTS_REQUIRED', 'INSPECTION'] } } }),
      this.prisma.claim.count({ where: { status: 'APPROVED' } }),
      this.prisma.payment.count({ where: { status: 'CAPTURED' } }),
      this.prisma.payment.count({ where: { status: 'CREATED' } }),
      this.prisma.proposal.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
      this.prisma.insuranceProduct.count({ where: { isActive: true } }),
      this.prisma.agent.count(),
      this.prisma.payment.aggregate({ where: { status: 'CAPTURED' }, _sum: { amount: true } }),
    ]);

    return {
      totalCustomers,
      activeCustomers,
      totalPolicies,
      activePolicies,
      expiredPolicies,
      pendingRenewals,
      totalClaims,
      pendingClaims,
      approvedClaims,
      successfulPayments,
      pendingPayments,
      pendingProposals,
      activeProducts,
      registeredAgents,
      premiumCollection: Number(premiumAgg._sum.amount ?? 0),
    };
  }

  getAuditLogs(page = 1, pageSize = 25) {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      skip: Math.max(0, (page - 1) * pageSize),
      take: Math.min(100, pageSize),
    });
  }

  listCustomers(page = 1, pageSize = 25) {
    return this.prisma.customer.findMany({
      skip: Math.max(0, (page - 1) * pageSize),
      take: Math.min(100, pageSize),
      include: { user: { select: { id: true, phone: true, email: true, isActive: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  listEmployees() {
    return this.prisma.employee.findMany({
      include: { user: { select: { id: true, email: true, phone: true, isActive: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  listAgents() {
    return this.prisma.agent.findMany({
      include: { user: { select: { id: true, email: true, phone: true, isActive: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  listRoles() {
    return this.prisma.role.findMany({ include: { permissions: { include: { permission: true } } } });
  }

  listPermissions() {
    return this.prisma.permission.findMany({ orderBy: { code: 'asc' } });
  }

  listInsurers() {
    return this.prisma.insuranceCompany.findMany({ include: { _count: { select: { products: true, policies: true } } } });
  }

  listProducts() {
    return this.prisma.insuranceProduct.findMany({ include: { insurer: true }, orderBy: { name: 'asc' } });
  }

  listQuotes() {
    return this.prisma.quote.findMany({ include: { product: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  listProposals() {
    return this.prisma.proposal.findMany({ include: { customer: true, quote: { include: { product: true } } }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  listUnderwriting() {
    return this.prisma.underwritingRecord.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  }

  listPolicies() {
    return this.prisma.policy.findMany({ include: { customer: true, product: true, insurer: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  listClaims() {
    return this.prisma.claim.findMany({ include: { policy: true, customer: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  listPayments() {
    return this.prisma.payment.findMany({ include: { refunds: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  listRefunds() {
    return this.prisma.refund.findMany({ include: { payment: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  listCommissions() {
    return this.prisma.commission.findMany({ include: { agent: true, policy: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  listTickets() {
    return this.prisma.supportTicket.findMany({ include: { customer: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  listSettings() {
    return this.prisma.systemSetting.findMany({ orderBy: { key: 'asc' } });
  }

  /** Never expose secret keys — return boolean configuration health only. */
  getIntegrationsHealth() {
    return [
      { key: 'razorpay', name: 'Razorpay Payments', configured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) },
      { key: 'razorpay_webhook', name: 'Razorpay Webhook Secret', configured: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET) },
      { key: 'msg91', name: 'MSG91 SMS OTP', configured: Boolean(process.env.MSG91_AUTH_KEY) },
      { key: 'resend', name: 'Resend Email', configured: Boolean(process.env.RESEND_API_KEY) },
      { key: 's3_storage', name: 'Private S3 Storage', configured: Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID) },
      { key: 'postgres', name: 'PostgreSQL Database', configured: Boolean(process.env.DATABASE_URL) },
    ];
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN', 'OPERATIONS_MANAGER', 'INSURANCE_MANAGER', 'CLAIMS_MANAGER', 'FINANCE_MANAGER', 'SUPPORT_MANAGER', 'AUDITOR')
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('metrics') metrics() { return this.admin.getDashboardMetrics(); }
  @Get('dashboard') dashboard() { return this.admin.getDashboardMetrics(); }
  @Get('analytics/policies') policyAnalytics() { return this.admin.getDashboardMetrics(); }
  @Get('analytics/premiums') premiumAnalytics() { return this.admin.getDashboardMetrics(); }
  @Get('analytics/claims') claimAnalytics() { return this.admin.getDashboardMetrics(); }
  @Get('customers') customers(@Query('page') page = '1', @Query('pageSize') pageSize = '25') { return this.admin.listCustomers(Number(page) || 1, Number(pageSize) || 25); }
  @Get('employees') employees() { return this.admin.listEmployees(); }
  @Get('agents') agents() { return this.admin.listAgents(); }
  @Get('roles') roles() { return this.admin.listRoles(); }
  @Get('permissions') permissions() { return this.admin.listPermissions(); }
  @Get('insurers') insurers() { return this.admin.listInsurers(); }
  @Get('products') products() { return this.admin.listProducts(); }
  @Get('quotes') quotes() { return this.admin.listQuotes(); }
  @Get('proposals') proposals() { return this.admin.listProposals(); }
  @Get('underwriting') underwriting() { return this.admin.listUnderwriting(); }
  @Get('policies') policies() { return this.admin.listPolicies(); }
  @Get('claims') claims() { return this.admin.listClaims(); }
  @Get('payments') @Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN', 'FINANCE_MANAGER', 'AUDITOR') payments() { return this.admin.listPayments(); }
  @Get('refunds') @Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN', 'FINANCE_MANAGER', 'AUDITOR') refunds() { return this.admin.listRefunds(); }
  @Get('reconciliation') @Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN', 'FINANCE_MANAGER', 'AUDITOR') reconciliation() { return this.admin.listPayments(); }
  @Get('commissions') @Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN', 'FINANCE_MANAGER', 'AUDITOR') commissions() { return this.admin.listCommissions(); }
  @Get('support/tickets') supportTickets() { return this.admin.listTickets(); }
  @Get('reports') reports() { return this.admin.getDashboardMetrics(); }
  @Get('settings') @Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN') settings() { return this.admin.listSettings(); }
  @Get('integrations') @Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN') integrations() { return this.admin.getIntegrationsHealth(); }
  @Get('audit-logs') auditLogs(@Query('page') page = '1', @Query('pageSize') pageSize = '25') { return this.admin.getAuditLogs(Number(page) || 1, Number(pageSize) || 25); }
}

@Module({
  imports: [AuthModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
