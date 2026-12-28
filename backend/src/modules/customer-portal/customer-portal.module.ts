import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  Injectable,
  Module,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { IsString, IsOptional, MinLength } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class CustomerProfileUpdateDto {
  @IsString() @IsOptional() fullName?: string;
  @IsString() @IsOptional() city?: string;
  @IsString() @IsOptional() pincode?: string;
}

class CustomerClaimCreateDto {
  @IsString() policyId!: string;
  @IsString() incidentDate!: string;
  @IsString() @MinLength(10) description!: string;
}

class CustomerTicketCreateDto {
  @IsString() subject!: string;
  @IsString() @IsOptional() policyNumber?: string;
  @IsString() @IsOptional() message?: string;
}

@Injectable()
export class CustomerPortalService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveCustomer(userId: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { userId },
      include: { user: { select: { id: true, phone: true, email: true, lastLoginAt: true } } },
    });
    if (!customer) throw new NotFoundException('Customer account not found.');
    return customer;
  }

  async getDashboard(userId: string) {
    const c = await this.resolveCustomer(userId);
    const [activePolicies, pendingClaims, upcomingRenewals, pendingPayments, policies, claims, notifications] =
      await Promise.all([
        this.prisma.policy.count({ where: { customerId: c.id, status: 'ACTIVE' } }),
        this.prisma.claim.count({
          where: { customerId: c.id, status: { in: ['REGISTERED', 'UNDER_REVIEW', 'DOCUMENTS_REQUIRED', 'INSPECTION'] } },
        }),
        this.prisma.renewal.count({ where: { policy: { customerId: c.id }, status: 'PENDING' } }),
        this.prisma.payment.count({ where: { proposal: { customerId: c.id }, status: 'CREATED' } }),
        this.prisma.policy.findMany({ where: { customerId: c.id }, include: { product: true, insurer: true }, orderBy: { expiryDate: 'asc' }, take: 5 }),
        this.prisma.claim.findMany({ where: { customerId: c.id }, orderBy: { updatedAt: 'desc' }, take: 5 }),
        this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 5 }),
      ]);

    return {
      customer: { id: c.id, fullName: c.fullName, phone: c.user.phone, email: c.user.email, city: c.city },
      metrics: { activePolicies, pendingClaims, upcomingRenewals, pendingPayments },
      recentPolicies: policies,
      recentClaims: claims,
      recentNotifications: notifications,
    };
  }

  async listPolicies(userId: string) {
    const c = await this.resolveCustomer(userId);
    return this.prisma.policy.findMany({
      where: { customerId: c.id },
      include: { product: true, insurer: true, renewals: true },
      orderBy: { expiryDate: 'asc' },
    });
  }

  async getPolicy(userId: string, policyId: string) {
    const c = await this.resolveCustomer(userId);
    const p = await this.prisma.policy.findFirst({
      where: { OR: [{ id: policyId }, { policyNumber: policyId }], customerId: c.id },
      include: { product: { include: { coverages: true, addons: true } }, insurer: true, renewals: true, claims: true },
    });
    if (!p) throw new NotFoundException('Policy not found for your account.');
    return p;
  }

  async listClaims(userId: string) {
    const c = await this.resolveCustomer(userId);
    return this.prisma.claim.findMany({
      where: { customerId: c.id },
      include: { policy: { include: { product: true } }, history: { orderBy: { createdAt: 'asc' } }, documents: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async registerClaim(userId: string, dto: CustomerClaimCreateDto) {
    const c = await this.resolveCustomer(userId);
    const policy = await this.prisma.policy.findFirst({ where: { id: dto.policyId, customerId: c.id } });
    if (!policy) throw new ForbiddenException('You can only register claims against your own policies.');

    const claimRef = `CLM-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    return this.prisma.$transaction(async (tx) => {
      const claim = await tx.claim.create({
        data: {
          claimRef,
          policyId: policy.id,
          customerId: c.id,
          incidentDate: new Date(dto.incidentDate),
          description: dto.description,
          status: 'REGISTERED',
        },
      });
      await tx.claimHistory.create({
        data: { claimId: claim.id, toStatus: 'REGISTERED', actorUserId: userId, note: 'Claim registered via customer portal.' },
      });
      await tx.auditLog.create({
        data: { actorUserId: userId, action: 'CUSTOMER_CLAIM_REGISTERED', entity: 'claims', entityId: claim.id },
      });
      return claim;
    });
  }

  async getClaim(userId: string, claimId: string) {
    const c = await this.resolveCustomer(userId);
    const claim = await this.prisma.claim.findFirst({
      where: { OR: [{ id: claimId }, { claimRef: claimId }], customerId: c.id },
      include: { policy: { include: { product: true } }, history: { orderBy: { createdAt: 'asc' } }, documents: { include: { document: true } } },
    });
    if (!claim) throw new NotFoundException('Claim not found for your account.');
    return claim;
  }

  async listRenewals(userId: string) {
    const c = await this.resolveCustomer(userId);
    return this.prisma.renewal.findMany({
      where: { policy: { customerId: c.id } },
      include: { policy: { include: { product: true, insurer: true } } },
      orderBy: { previousExpiry: 'asc' },
    });
  }

  async listPayments(userId: string) {
    const c = await this.resolveCustomer(userId);
    return this.prisma.payment.findMany({
      where: { proposal: { customerId: c.id } },
      include: { refunds: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async listDocuments(userId: string) {
    return this.prisma.document.findMany({
      where: { uploadedByUserId: userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getProfile(userId: string) {
    return this.resolveCustomer(userId);
  }

  async updateProfile(userId: string, dto: CustomerProfileUpdateDto) {
    const c = await this.resolveCustomer(userId);
    const updated = await this.prisma.customer.update({ where: { id: c.id }, data: dto });
    await this.prisma.auditLog.create({
      data: { actorUserId: userId, action: 'CUSTOMER_PROFILE_UPDATED', entity: 'customers', entityId: c.id },
    });
    return updated;
  }

  async listConsents(userId: string) {
    return this.prisma.consentRecord.findMany({ where: { userId }, orderBy: { recordedAt: 'desc' } });
  }

  async listSupport(userId: string) {
    const c = await this.resolveCustomer(userId);
    return this.prisma.supportTicket.findMany({ where: { customerId: c.id }, orderBy: { createdAt: 'desc' } });
  }

  async createSupport(userId: string, dto: CustomerTicketCreateDto) {
    const c = await this.resolveCustomer(userId);
    const ticketRef = `TKT-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    return this.prisma.supportTicket.create({
      data: {
        ticketRef,
        customerId: c.id,
        policyNumber: dto.policyNumber,
        subject: dto.subject,
        status: 'OPEN',
        notes: dto.message ? [{ author: 'customer', body: dto.message, at: new Date().toISOString() }] : [],
      },
    });
  }

  async listNotifications(userId: string) {
    return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 });
  }

  async markAllNotificationsRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, status: { not: 'READ' } },
      data: { status: 'READ' },
    });
    return { updated: true };
  }

  async listSessions(userId: string) {
    return this.prisma.authSession.findMany({
      where: { userId, revokedAt: null },
      select: { id: true, ipAddress: true, userAgent: true, createdAt: true, expiresAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async revokeSession(userId: string, sessionId: string) {
    const session = await this.prisma.authSession.findFirst({ where: { id: sessionId, userId } });
    if (!session) throw new NotFoundException('Session not found.');
    await this.prisma.authSession.update({ where: { id: sessionId }, data: { revokedAt: new Date() } });
    return { revoked: true };
  }

  async requestPrivacyAction(userId: string, type: 'DATA_EXPORT' | 'ACCOUNT_CLOSURE') {
    await this.prisma.outboxEvent.create({
      data: { topic: `customer.privacy.${type.toLowerCase()}`, aggregateId: userId, payload: { userId, type } },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: userId, action: `PRIVACY_${type}_REQUESTED`, entity: 'users', entityId: userId },
    });
    return { accepted: true, type, message: 'Privacy request logged for verification.' };
  }
}

@ApiTags('customer-portal')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('customer')
export class CustomerPortalController {
  constructor(private readonly service: CustomerPortalService) {}

  @Get('dashboard')
  dashboard(@Req() req: any) { return this.service.getDashboard(req.user.sub); }

  @Get('policies')
  policies(@Req() req: any) { return this.service.listPolicies(req.user.sub); }

  @Get('policies/:id')
  policy(@Req() req: any, @Param('id') id: string) { return this.service.getPolicy(req.user.sub, id); }

  @Get('claims')
  claims(@Req() req: any) { return this.service.listClaims(req.user.sub); }

  @Post('claims')
  registerClaim(@Req() req: any, @Body() dto: CustomerClaimCreateDto) { return this.service.registerClaim(req.user.sub, dto); }

  @Get('claims/:id')
  claim(@Req() req: any, @Param('id') id: string) { return this.service.getClaim(req.user.sub, id); }

  @Get('renewals')
  renewals(@Req() req: any) { return this.service.listRenewals(req.user.sub); }

  @Get('payments')
  payments(@Req() req: any) { return this.service.listPayments(req.user.sub); }

  @Get('documents')
  documents(@Req() req: any) { return this.service.listDocuments(req.user.sub); }

  @Get('profile')
  profile(@Req() req: any) { return this.service.getProfile(req.user.sub); }

  @Patch('profile')
  updateProfile(@Req() req: any, @Body() dto: CustomerProfileUpdateDto) { return this.service.updateProfile(req.user.sub, dto); }

  @Get('profile/consents')
  consents(@Req() req: any) { return this.service.listConsents(req.user.sub); }

  @Get('support')
  support(@Req() req: any) { return this.service.listSupport(req.user.sub); }

  @Post('support')
  createSupport(@Req() req: any, @Body() dto: CustomerTicketCreateDto) { return this.service.createSupport(req.user.sub, dto); }

  @Get('notifications')
  notifications(@Req() req: any) { return this.service.listNotifications(req.user.sub); }

  @Patch('notifications/read-all')
  markAllRead(@Req() req: any) { return this.service.markAllNotificationsRead(req.user.sub); }

  @Get('security/sessions')
  sessions(@Req() req: any) { return this.service.listSessions(req.user.sub); }

  @Delete('security/sessions/:id')
  revokeSession(@Req() req: any, @Param('id') id: string) { return this.service.revokeSession(req.user.sub, id); }

  @Post('security/data-export')
  dataExport(@Req() req: any) { return this.service.requestPrivacyAction(req.user.sub, 'DATA_EXPORT'); }

  @Post('security/account-closure')
  accountClosure(@Req() req: any) { return this.service.requestPrivacyAction(req.user.sub, 'ACCOUNT_CLOSURE'); }
}

@Module({
  imports: [AuthModule],
  controllers: [CustomerPortalController],
  providers: [CustomerPortalService],
})
export class CustomerPortalModule {}
