import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Injectable,
  Module,
  NotFoundException,
  Post,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  Equals,
} from 'class-validator';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.module';
import { enforceRateLimit, sanitizeText } from '../../common/rate-limit';
import { sendTransactionalEmail } from '../../common/email';

export const SUPPORT_EMAIL = 'support@quickcover.example';
const CONTACT_TOPICS = ['Policy Query', 'Claim Support', 'Renewal Help', 'Grievance', 'Partnership', 'Other'] as const;

/* -------------------------------------------------------------------------- */
/*  DTOs                                                                      */
/* -------------------------------------------------------------------------- */

class PublicContactDto {
  @IsString()
  @MinLength(2, { message: 'Full name must be at least 2 characters.' })
  @MaxLength(80)
  fullName!: string;

  @IsEmail({}, { message: 'Enter a valid email address.' })
  @MaxLength(120)
  email!: string;

  @Matches(/^[6-9]\d{9}$/, { message: 'Mobile must be a valid 10-digit Indian mobile number.' })
  mobile!: string;

  @IsIn(CONTACT_TOPICS, { message: 'Select a valid subject.' })
  subject!: (typeof CONTACT_TOPICS)[number];

  @IsString()
  @MinLength(12, { message: 'Message must be at least 12 characters.' })
  @MaxLength(2000)
  message!: string;

  @IsBoolean()
  @Equals(true, { message: 'Consent is required to submit this form.' })
  consent!: boolean;

  /** Honeypot field: real users never fill this hidden input. */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}

class TrackClaimDto {
  @IsString()
  @Matches(/^[A-Za-z0-9-]{4,40}$/, { message: 'Enter a valid claim reference number.' })
  claimRef!: string;

  @Matches(/^[6-9]\d{9}$/, { message: 'Enter the registered 10-digit Indian mobile number.' })
  mobile!: string;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const CLAIM_STATUS_LABELS: Record<string, string> = {
  REGISTERED: 'Claim registered',
  UNDER_REVIEW: 'Under review',
  DOCUMENTS_REQUIRED: 'Documents required',
  INSPECTION: 'Inspection or assessment in progress',
  APPROVED: 'Approved by insurer',
  REJECTED: 'Rejected by insurer',
  SETTLEMENT_PROCESSING: 'Settlement processing',
  SETTLED: 'Settled',
  CLOSED: 'Closed',
};

const CLAIM_CATEGORY_LABELS: Record<string, string> = {
  MOTOR: 'Motor',
  HEALTH: 'Health',
  TRAVEL: 'Travel',
  HOME: 'Home',
  LIFE: 'Life',
  COMMERCIAL: 'Business',
};

function lastTenDigits(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10);
}

function clientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) return forwarded.split(',')[0].trim();
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

/* -------------------------------------------------------------------------- */
/*  Services                                                                  */
/* -------------------------------------------------------------------------- */

@Injectable()
export class PublicSupportService {
  constructor(private readonly prisma: PrismaService) {}

  async submitContact(dto: PublicContactDto, ip: string) {
    // Silently accept honeypot submissions without persisting anything.
    if (dto.website && dto.website.trim().length > 0) {
      return { ticketRef: `QC-${new Date().getFullYear()}-000000`, emailStatus: 'NOT_CONFIGURED' as const };
    }

    const fullName = sanitizeText(dto.fullName, 80);
    const subject = sanitizeText(dto.subject, 40);
    const message = sanitizeText(dto.message, 2000);
    const email = dto.email.trim().toLowerCase();
    const mobile = dto.mobile.trim();

    const ticketRef = `QC-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    const consentAt = new Date();

    try {
      await this.prisma.supportTicket.create({
        data: {
          ticketRef,
          category: subject,
          contactName: fullName,
          contactEmail: email,
          contactMobile: mobile,
          subject: `${subject}: ${message.slice(0, 70)}`,
          priority: subject === 'Grievance' ? 'HIGH' : 'NORMAL',
          notes: {
            message,
            source: 'public_contact_form',
            consentAt: consentAt.toISOString(),
            ipHint: ip.slice(0, 64),
          },
          consentAt,
        },
      });
    } catch {
      throw new ServiceUnavailableException(
        'The support desk is temporarily unavailable. Please try again in a few minutes.',
      );
    }

    const emailStatus = await sendTransactionalEmail(
      email,
      `We received your message — reference ${ticketRef}`,
      [
        `Hello ${fullName},`,
        '',
        `Thank you for contacting QuickCover support. Your reference number is ${ticketRef}.`,
        `Subject: ${subject}`,
        '',
        'Our support desk will respond using the contact details you provided. For security, never share passwords, OTPs or full card numbers by email.',
        '',
        'QuickCover Support (demonstration platform)',
      ].join('\n'),
    );

    const inbox = process.env.SUPPORT_INBOX_EMAIL;
    if (inbox) {
      await sendTransactionalEmail(
        inbox,
        `[QuickCover] New contact enquiry ${ticketRef} — ${subject}`,
        `From: ${fullName} <${email}> / +91 ${mobile}\n\n${message}`,
      );
    }

    return { ticketRef, emailStatus };
  }
}

@Injectable()
export class PublicClaimsService {
  constructor(private readonly prisma: PrismaService) {}

  async track(dto: TrackClaimDto) {
    const claimRef = dto.claimRef.trim().toUpperCase();

    let claim;
    try {
      claim = await this.prisma.claim.findUnique({
        where: { claimRef },
        include: {
          customer: { include: { user: true } },
          policy: { include: { product: true } },
          history: { orderBy: { createdAt: 'asc' } },
          documents: { include: { document: true } },
        },
      });
    } catch {
      throw new ServiceUnavailableException(
        'The claim tracking service is temporarily unavailable. Please try again shortly.',
      );
    }

    // Generic message for both unknown references and mismatched mobiles so the
    // endpoint cannot be used to discover whether another customer's claim exists.
    const notFoundMessage =
      'We could not find a claim matching that reference and registered mobile number. Check the details and try again.';

    if (!claim) throw new NotFoundException(notFoundMessage);
    if (lastTenDigits(claim.customer.user.phone) !== dto.mobile) {
      throw new NotFoundException(notFoundMessage);
    }

    const timeline =
      claim.history.length > 0
        ? claim.history.map((h) => ({
            status: h.toStatus as string,
            label: CLAIM_STATUS_LABELS[h.toStatus] ?? h.toStatus,
            note: h.note,
            at: h.createdAt.toISOString(),
          }))
        : [
            {
              status: claim.status as string,
              label: CLAIM_STATUS_LABELS[claim.status] ?? claim.status,
              note: 'Claim registered.',
              at: claim.createdAt.toISOString(),
            },
          ];

    const pendingDocuments: string[] = [];
    for (const doc of claim.documents) {
      if (!doc.verified) pendingDocuments.push(`${doc.docType} — awaiting verification`);
    }
    if (claim.status === 'DOCUMENTS_REQUIRED') {
      const latestNote = claim.history.length > 0 ? claim.history[claim.history.length - 1].note : null;
      pendingDocuments.push(
        latestNote && latestNote.trim().length > 0
          ? latestNote
          : 'Additional documents have been requested. Check the latest update from the claims team.',
      );
    }

    return {
      claimRef: claim.claimRef,
      claimType:
        CLAIM_CATEGORY_LABELS[claim.policy.product.category] ?? claim.policy.product.category,
      status: claim.status as string,
      statusLabel: CLAIM_STATUS_LABELS[claim.status] ?? claim.status,
      registeredAt: claim.createdAt.toISOString(),
      lastUpdatedAt: claim.updatedAt.toISOString(),
      timeline,
      pendingDocuments,
      supportContact: {
        email: SUPPORT_EMAIL,
        note: 'Quote your claim reference in every message. Never share OTPs or passwords.',
      },
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  Controllers — intentionally unguarded public endpoints                    */
/* -------------------------------------------------------------------------- */

@ApiTags('public')
@Controller('support')
export class PublicSupportController {
  constructor(private readonly support: PublicSupportService) {}

  @Post('contact')
  @HttpCode(HttpStatus.CREATED)
  submitContact(@Body() dto: PublicContactDto, @Req() req: Request) {
    const ip = clientIp(req);
    enforceRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    return this.support.submitContact(dto, ip);
  }
}

@ApiTags('public')
@Controller('claims')
export class PublicClaimsController {
  constructor(private readonly claims: PublicClaimsService) {}

  @Post('track')
  @HttpCode(HttpStatus.OK)
  track(@Body() dto: TrackClaimDto, @Req() req: Request) {
    const ip = clientIp(req);
    enforceRateLimit(`track:${ip}`, 10, 10 * 60 * 1000);
    return this.claims.track(dto);
  }
}

@Module({
  controllers: [PublicSupportController, PublicClaimsController],
  providers: [PublicSupportService, PublicClaimsService],
})
export class PublicModule {}
