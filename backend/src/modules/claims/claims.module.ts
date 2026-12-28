import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  Req,
  UseGuards,
  Injectable,
  Module,
  NotFoundException,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ClaimStatus } from '@prisma/client';
import { IsString, IsEnum, IsOptional, IsNumber, Min, Matches } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles, RequirePermissions } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';
import { randomBytes } from 'crypto';

class TrackClaimDto {
  @IsString()
  claimRef!: string;

  @IsString()
  @Matches(/^[6-9]\d{9}$/)
  mobile!: string;
}

const TRACK_WINDOW_MS = 10 * 60 * 1000;
const TRACK_MAX_PER_WINDOW = 10;

class SubmitClaimDto {
  @IsString()
  policyId!: string;

  @IsString()
  incidentDate!: string;

  @IsString()
  description!: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  claimedAmount?: number;
}

class UpdateClaimStatusDto {
  @IsEnum(ClaimStatus)
  status!: ClaimStatus;

  @IsString()
  note!: string;

  @IsString()
  @IsOptional()
  decisionReason?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  approvedAmount?: number;
}

const ALLOWED_TRANSITIONS: Record<ClaimStatus, ClaimStatus[]> = {
  REGISTERED: ['UNDER_REVIEW', 'DOCUMENTS_REQUIRED'],
  UNDER_REVIEW: ['DOCUMENTS_REQUIRED', 'INSPECTION', 'APPROVED', 'REJECTED'],
  DOCUMENTS_REQUIRED: ['UNDER_REVIEW', 'REJECTED'],
  INSPECTION: ['APPROVED', 'REJECTED'],
  APPROVED: ['SETTLEMENT_PROCESSING', 'CLOSED'],
  REJECTED: ['CLOSED'],
  SETTLEMENT_PROCESSING: ['SETTLED'],
  SETTLED: ['CLOSED'],
  CLOSED: [],
};

@Injectable()
export class ClaimsService {
  private readonly trackHits = new Map<string, number[]>();

  constructor(private readonly prisma: PrismaService) {}

  async trackPublicClaim(dto: TrackClaimDto, ipKey: string) {
    const now = Date.now();
    const recent = (this.trackHits.get(ipKey) ?? []).filter((ts) => now - ts < TRACK_WINDOW_MS);
    if (recent.length >= TRACK_MAX_PER_WINDOW) {
      throw new HttpException(
        { message: 'Too many tracking attempts. Retry later.', retryAfterSeconds: Math.ceil(TRACK_WINDOW_MS / 1000) },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    recent.push(now);
    this.trackHits.set(ipKey, recent);

    const ref = dto.claimRef.trim().toUpperCase();
    const claim = await this.prisma.claim.findUnique({
      where: { claimRef: ref },
      include: {
        customer: { include: { user: { select: { phone: true } } } },
        policy: { include: { product: true } },
        history: { orderBy: { createdAt: 'asc' } },
        documents: true,
      },
    });

    // Privacy rule: identical generic error whether reference is missing or mobile mismatches.
    if (!claim || claim.customer.user.phone !== dto.mobile.trim()) {
      throw new NotFoundException(
        'We could not find a claim matching that reference and registered mobile number.',
      );
    }

    const pendingDocuments = claim.documents
      .filter((d) => !d.verified)
      .map((d) => `${d.docType} (awaiting verification)`);

    return {
      claimRef: claim.claimRef,
      claimType: claim.policy.product.category,
      status: claim.status,
      statusLabel: claim.status.replace(/_/g, ' '),
      registeredAt: claim.createdAt.toISOString(),
      lastUpdatedAt: claim.updatedAt.toISOString(),
      timeline: claim.history.map((h) => ({
        status: h.toStatus,
        label: h.toStatus.replace(/_/g, ' '),
        note: h.note,
        at: h.createdAt.toISOString(),
      })),
      pendingDocuments,
      supportContact: {
        email: process.env.SUPPORT_EMAIL || 'support@quickcover.example',
        note: 'Quote your claim reference in all correspondence.',
      },
    };
  }

  async submit(dto: SubmitClaimDto, actorUserId: string) {
    const policy = await this.prisma.policy.findUnique({ where: { id: dto.policyId } });
    if (!policy) throw new NotFoundException('Policy not found.');
    if (policy.status !== 'ACTIVE' && policy.status !== 'EXPIRING_SOON') {
      throw new BadRequestException('Claims can only be filed against active policies.');
    }

    const claimRef = `CLM-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;

    return this.prisma.$transaction(async (tx) => {
      const claim = await tx.claim.create({
        data: {
          claimRef,
          policyId: policy.id,
          customerId: policy.customerId,
          incidentDate: new Date(dto.incidentDate),
          description: dto.description,
          claimedAmount: dto.claimedAmount,
          status: 'REGISTERED',
        },
      });
      await tx.claimHistory.create({
        data: {
          claimId: claim.id,
          toStatus: 'REGISTERED',
          actorUserId,
          note: 'Claim registered by user.',
        },
      });
      await tx.auditLog.create({
        data: { actorUserId, action: 'CLAIM_SUBMITTED', entity: 'claims', entityId: claim.id },
      });
      return claim;
    });
  }

  async transition(claimId: string, dto: UpdateClaimStatusDto, actorUserId: string) {
    const existing = await this.prisma.claim.findUnique({ where: { id: claimId } });
    if (!existing) throw new NotFoundException('Claim not found.');

    const allowed = ALLOWED_TRANSITIONS[existing.status] ?? [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(`Cannot transition claim from ${existing.status} to ${dto.status}.`);
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.claim.update({
        where: { id: claimId },
        data: {
          status: dto.status,
          decisionReason: dto.decisionReason ?? existing.decisionReason,
          approvedAmount: dto.approvedAmount ?? existing.approvedAmount,
          settledAt: dto.status === 'SETTLED' ? new Date() : existing.settledAt,
        },
      });
      await tx.claimHistory.create({
        data: {
          claimId,
          fromStatus: existing.status,
          toStatus: dto.status,
          actorUserId,
          note: dto.note,
        },
      });
      await tx.auditLog.create({
        data: {
          actorUserId,
          action: `CLAIM_${dto.status}`,
          entity: 'claims',
          entityId: claimId,
          metadata: { from: existing.status, to: dto.status, reason: dto.decisionReason },
        },
      });
      return updated;
    });
  }

  async findById(id: string) {
    const claim = await this.prisma.claim.findUnique({
      where: { id },
      include: { history: { orderBy: { createdAt: 'desc' } }, documents: true, policy: true },
    });
    if (!claim) throw new NotFoundException('Claim not found.');
    return claim;
  }

  async timeline(id: string) {
    await this.findById(id);
    return this.prisma.claimHistory.findMany({
      where: { claimId: id },
      orderBy: { createdAt: 'asc' },
    });
  }

  async attachDocument(
    claimId: string,
    payload: { docType: string; documentId: string },
    actorUserId: string,
  ) {
    await this.findById(claimId);
    const doc = await this.prisma.claimDocument.create({
      data: {
        claimId,
        documentId: payload.documentId,
        docType: payload.docType,
      },
      include: { document: true },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId, action: 'CLAIM_DOC_ATTACHED', entity: 'claim_documents', entityId: doc.id },
    });
    return doc;
  }

  list() {
    return this.prisma.claim.findMany({
      include: { history: { orderBy: { createdAt: 'desc' } }, policy: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}

@ApiTags('claims')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('claims')
export class ClaimsController {
  constructor(private readonly claims: ClaimsService) {}

  @Post()
  submit(@Body() dto: SubmitClaimDto, @Req() req: any) {
    return this.claims.submit(dto, req.user.sub);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'CLAIMS_MANAGER', 'CLAIMS_EXECUTIVE', 'INSURANCE_MANAGER')
  list() {
    return this.claims.list();
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  findOne(@Param('id') id: string) {
    return this.claims.findById(id);
  }

  @Get(':id/timeline')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  timeline(@Param('id') id: string) {
    return this.claims.timeline(id);
  }

  @Post(':id/documents')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  addDocument(
    @Param('id') id: string,
    @Body() body: { docType: string; documentId: string },
    @Req() req: any,
  ) {
    return this.claims.attachDocument(id, body, req.user.sub);
  }

  @Patch(':id/status')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'CLAIMS_MANAGER', 'CLAIMS_EXECUTIVE')
  @RequirePermissions('claims:approve')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateClaimStatusDto, @Req() req: any) {
    return this.claims.transition(id, dto, req.user.sub);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [ClaimsController],
  providers: [ClaimsService],
})
export class ClaimsModule {}
