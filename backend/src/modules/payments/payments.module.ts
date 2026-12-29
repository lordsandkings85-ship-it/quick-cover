import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Headers,
  Req,
  Injectable,
  Module,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  ServiceUnavailableException,
  UseGuards,
} from '@nestjs/common';
import { IsString, IsNumber, Min } from 'class-validator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { createHmac, timingSafeEqual } from 'crypto';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, Roles, RolesGuard } from '../../common/auth.guards';
import { assertDifferentActor } from '../../common/mfa.util';
import { AuthModule } from '../auth/auth.module';

class CreateOrderDto {
  @IsString()
  proposalId!: string;

  @IsString()
  idempotencyKey!: string;

  @IsNumber()
  @Min(1)
  amountInr!: number;
}

class VerifyPaymentDto {
  @IsString()
  razorpayOrderId!: string;

  @IsString()
  razorpayPaymentId!: string;

  @IsString()
  razorpaySignature!: string;
}

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrder(dto: CreateOrderDto) {
    const existing = await this.prisma.payment.findUnique({
      where: { idempotencyKey: dto.idempotencyKey },
    });
    if (existing) return existing;

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const keyId = process.env.RAZORPAY_KEY_ID;
    if (!keyId || !keySecret) {
      throw new ServiceUnavailableException(
        'Razorpay credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on the backend.',
      );
    }

    // Production integration calls https://api.razorpay.com/v1/orders with Basic Auth (keyId:keySecret)
    throw new ServiceUnavailableException('Wire live HTTP call to Razorpay Orders API after adding merchant credentials.');
  }

  async verifySignature(dto: VerifyPaymentDto) {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) throw new ServiceUnavailableException('RAZORPAY_KEY_SECRET not configured.');

    const expected = createHmac('sha256', secret)
      .update(`${dto.razorpayOrderId}|${dto.razorpayPaymentId}`)
      .digest('hex');

    const a = Buffer.from(expected, 'hex');
    const b = Buffer.from(dto.razorpaySignature, 'hex');
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new BadRequestException('Invalid Razorpay signature. Payment not marked successful.');
    }

    return this.prisma.payment.update({
      where: { providerOrderId: dto.razorpayOrderId },
      data: {
        providerPaymentId: dto.razorpayPaymentId,
        signatureVerified: true,
        status: 'CAPTURED',
      },
    });
  }

  async listHistory() {
    return this.prisma.payment.findMany({
      include: { refunds: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getReceipt(id: string) {
    const payment = await this.findById(id);
    if (payment.status !== 'CAPTURED') {
      throw new BadRequestException('Receipts are issued only for verified CAPTURED payments.');
    }
    return {
      receiptRef: `RCP-${payment.id.slice(0, 8).toUpperCase()}`,
      orderId: payment.providerOrderId,
      paymentId: payment.providerPaymentId,
      amount: Number(payment.amount),
      currency: payment.currency,
      status: payment.status,
      verified: payment.signatureVerified,
      issuedAt: payment.updatedAt.toISOString(),
    };
  }

  async requestRefund(id: string, reason: string, amountInr?: number) {
    const payment = await this.findById(id);
    if (payment.status !== 'CAPTURED') {
      throw new BadRequestException('Refunds can only be requested for CAPTURED payments.');
    }
    const maxAmount = Number(payment.amount);
    const refundAmount = amountInr ?? maxAmount;
    if (!Number.isFinite(refundAmount) || refundAmount <= 0 || refundAmount > maxAmount) {
      throw new BadRequestException('Invalid refund amount.');
    }

    return this.prisma.$transaction(async (tx) => {
      const refund = await tx.refund.create({
        data: { paymentId: payment.id, amount: refundAmount, reason, status: 'REQUESTED' },
      });
      await tx.outboxEvent.create({
        data: { topic: 'payment.refund.requested', aggregateId: refund.id, payload: { paymentId: payment.id, refundAmount } },
      });
      return refund;
    });
  }

  async findById(id: string) {
    const payment = await this.prisma.payment.findFirst({
      where: { OR: [{ id }, { providerOrderId: id }] },
      include: { refunds: true },
    });
    if (!payment) throw new NotFoundException('Payment record not found.');
    return payment;
  }

  async handleWebhook(rawBody: string, signatureHeader?: string, eventIdHeader?: string) {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) throw new ServiceUnavailableException('RAZORPAY_WEBHOOK_SECRET not configured.');
    if (!signatureHeader) throw new UnauthorizedException('Missing webhook signature header.');

    const expected = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signatureHeader, 'utf8');
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new UnauthorizedException('Webhook signature verification failed.');
    }

    let parsed: Record<string, any> = {};
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      throw new BadRequestException('Invalid JSON webhook payload.');
    }

    const providerEventId = eventIdHeader || parsed?.payload?.payment?.entity?.id || parsed?.event_id;
    const eventType = String(parsed?.event || 'unknown');

    if (providerEventId) {
      const existing = await this.prisma.webhookEvent.findUnique({ where: { providerEventId } });
      if (existing) {
        return { verified: true, deduplicated: true, providerEventId };
      }

      await this.prisma.$transaction(async (tx) => {
        await tx.webhookEvent.create({
          data: {
            provider: 'RAZORPAY',
            providerEventId,
            eventType,
            signatureValid: true,
            payload: parsed,
            processedAt: new Date(),
          },
        });
        await tx.paymentEvent.create({
          data: {
            orderRef: String(parsed?.payload?.payment?.entity?.order_id || 'unknown'),
            eventType,
            payload: parsed,
          },
        });
        await tx.outboxEvent.create({
          data: {
            topic: 'payment.webhook.verified',
            aggregateId: providerEventId,
            payload: { eventType, providerEventId },
          },
        });
      });
    }

    return { verified: true, deduplicated: false, eventType };
  }
}

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('orders')
  createOrder(@Body() dto: CreateOrderDto) {
    return this.payments.createOrder(dto);
  }

  @Post('create-order')
  createOrderAlias(@Body() dto: CreateOrderDto) {
    return this.payments.createOrder(dto);
  }

  @Get('history')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN', 'FINANCE_MANAGER', 'AUDITOR')
  history() {
    return this.payments.listHistory();
  }

  @Get(':id/receipt')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  receipt(@Param('id') id: string) {
    return this.payments.getReceipt(id);
  }

  @Post(':id/refund')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER')
  refund(
    @Param('id') id: string,
    @Body() body: { reason: string; amountInr?: number; initiatorUserId?: string },
    @Req() req: any,
  ) {
    assertDifferentActor('refund', body.initiatorUserId, req.user?.sub);
    return this.payments.requestRefund(id, body.reason, body.amountInr);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.payments.findById(id);
  }

  @Post('verify')
  verify(@Body() dto: VerifyPaymentDto) {
    return this.payments.verifySignature(dto);
  }

  @Post('webhook')
  webhook(
    @Req() req: any,
    @Headers('x-razorpay-signature') sig?: string,
    @Headers('x-razorpay-event-id') eventId?: string,
  ) {
    const raw = typeof req.rawBody === 'string' ? req.rawBody : JSON.stringify(req.body ?? {});
    return this.payments.handleWebhook(raw, sig, eventId);
  }

  @Post('webhooks/razorpay')
  webhookRazorpayAlias(
    @Req() req: any,
    @Headers('x-razorpay-signature') sig?: string,
    @Headers('x-razorpay-event-id') eventId?: string,
  ) {
    const raw = typeof req.rawBody === 'string' ? req.rawBody : JSON.stringify(req.body ?? {});
    return this.payments.handleWebhook(raw, sig, eventId);
  }

  @Post('webhooks/provider')
  webhookProviderAlias(
    @Req() req: any,
    @Headers('x-razorpay-signature') sig?: string,
    @Headers('x-razorpay-event-id') eventId?: string,
  ) {
    const raw = typeof req.rawBody === 'string' ? req.rawBody : JSON.stringify(req.body ?? {});
    return this.payments.handleWebhook(raw, sig, eventId);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
