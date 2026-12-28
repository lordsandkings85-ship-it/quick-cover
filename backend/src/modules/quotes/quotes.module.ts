import { Controller, Post, Get, Param, Body, UseGuards, Injectable, Module, NotFoundException, BadRequestException } from '@nestjs/common';
import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard } from '../../common/auth.guards';
import { calculatePremiumDecimal } from '../../common/pricing.util';
import { createCorrelationId } from '../../common/reliability.util';
import { AuthModule } from '../auth/auth.module';
import { randomBytes } from 'crypto';

class CreateQuoteDto {
  @IsString()
  productCode!: string;

  @IsString()
  identifier!: string;

  @IsNumber()
  @Min(0)
  @Max(20)
  @IsOptional()
  vehicleAgeYears?: number;

  @IsNumber()
  @Min(0)
  @Max(90)
  @IsOptional()
  ncbPct?: number;

  @IsNumber()
  @Min(100)
  basePremiumInput!: number;
}

@Injectable()
export class QuotesService {
  constructor(private readonly prisma: PrismaService) {}

  async createQuote(dto: CreateQuoteDto, actorUserId?: string) {
    const product = await this.prisma.insuranceProduct.findUnique({
      where: { code: dto.productCode },
      include: { insurer: true },
    });
    if (!product || !product.isActive) {
      throw new NotFoundException(`Active product "${dto.productCode}" not found.`);
    }

    const base = Number(dto.basePremiumInput);
    const ncbPct = Math.min(90, Math.max(0, dto.ncbPct ?? 0));
    const discountInr = product.category === 'MOTOR' ? (base * ncbPct) / 100 : 0;
    const calc = calculatePremiumDecimal({
      basePremiumInr: base,
      discountInr,
      gstRatePct: Number(product.gstRatePct),
      taxTreatment: product.taxTreatment,
    });

    const quoteRef = `QT-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    const correlationId = createCorrelationId();
    const isEstimateOnly = !product.insurer.apiAdapterKey || product.insurer.apiAdapterKey === 'sandbox';

    const customer = actorUserId
      ? await this.prisma.customer.findUnique({ where: { userId: actorUserId } })
      : null;

    return this.prisma.$transaction(async (tx) => {
      const quote = await tx.quote.create({
        data: {
          quoteRef,
          customerId: customer?.id ?? null,
          productId: product.id,
          inputPayload: { ...dto },
          ratingSummary: {
            mode: isEstimateOnly ? 'ESTIMATE_SANDBOX' : 'INSURER_ADAPTER',
            calculationReference: calc.calculationReference,
            correlationId,
            gstRatePct: Number(product.gstRatePct),
            taxTreatment: product.taxTreatment,
          },
          isEstimateOnly,
          basePremium: calc.basePremium,
          discountAmount: calc.discount,
          addonAmount: calc.addOnPremium,
          gstAmount: calc.taxAmount,
          totalPremium: calc.totalPremium,
          expiresAt,
        },
        include: { product: true },
      });

      await tx.quoteOffer.create({
        data: {
          quoteId: quote.id,
          insurerCode: product.insurer.code,
          productCode: product.code,
          basePremium: calc.basePremium,
          addOnPremium: calc.addOnPremium,
          discountAmount: calc.discount,
          taxAmount: calc.taxAmount,
          totalPremium: calc.totalPremium,
          isEstimateOnly,
          expiresAt,
        },
      });

      await tx.quoteSnapshot.create({
        data: {
          quoteId: quote.id,
          correlationId,
          inputPayload: { ...dto },
          outputSnapshot: { ...calc },
          calculationRef: calc.calculationReference,
        },
      });

      await tx.outboxEvent.create({
        data: { topic: 'quote.created', aggregateId: quote.id, payload: { quoteRef, correlationId } },
      });

      return quote;
    });
  }

  async getByRef(quoteRef: string) {
    const quote = await this.prisma.quote.findFirst({
      where: { OR: [{ quoteRef }, { id: quoteRef }] },
      include: { product: { include: { insurer: true } } },
    });
    if (!quote) throw new NotFoundException('Quote not found.');
    if (quote.expiresAt < new Date() && quote.status === 'ACTIVE') {
      await this.prisma.quote.update({ where: { id: quote.id }, data: { status: 'EXPIRED' } });
      throw new BadRequestException('Quote has expired. Please regenerate.');
    }
    return quote;
  }

  async listOffers(quoteId: string) {
    const quote = await this.getByRef(quoteId);
    const offers = await this.prisma.quoteOffer.findMany({ where: { quoteId: quote.id } });
    return { quoteRef: quote.quoteRef, isEstimateOnly: quote.isEstimateOnly, offers };
  }

  async selectOffer(quoteId: string, offerId: string) {
    const quote = await this.getByRef(quoteId);
    const offer = await this.prisma.quoteOffer.findFirst({ where: { id: offerId, quoteId: quote.id } });
    if (!offer) throw new NotFoundException('Offer not found for this quote.');
    return this.prisma.$transaction(async (tx) => {
      await tx.quoteOffer.updateMany({ where: { quoteId: quote.id }, data: { isSelected: false } });
      return tx.quoteOffer.update({ where: { id: offer.id }, data: { isSelected: true } });
    });
  }

  async compareOptions(quoteId: string) {
    const quote = await this.getByRef(quoteId);
    const peers = await this.prisma.insuranceProduct.findMany({
      where: { category: quote.product.category, isActive: true },
      include: { insurer: true, coverages: true },
      take: 5,
    });
    return {
      baseQuoteRef: quote.quoteRef,
      isEstimateOnly: quote.isEstimateOnly,
      baseTotalPremium: Number(quote.totalPremium),
      eligibleProducts: peers.map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        insurer: p.insurer.name,
        gstRatePct: Number(p.gstRatePct),
        taxTreatment: p.taxTreatment,
        coverages: p.coverages.map((c) => c.name),
      })),
    };
  }
}

@ApiTags('quotes')
@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotes: QuotesService) {}

  @Post()
  create(@Body() dto: CreateQuoteDto) {
    return this.quotes.createQuote(dto);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.quotes.getByRef(id);
  }

  @Get(':id/offers')
  offers(@Param('id') id: string) {
    return this.quotes.listOffers(id);
  }

  @Post(':id/compare')
  compare(@Param('id') id: string) {
    return this.quotes.compareOptions(id);
  }

  @Post(':id/select')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  select(@Param('id') id: string, @Body() body: { offerId: string }) {
    return this.quotes.selectOffer(id, body.offerId);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [QuotesController],
  providers: [QuotesService],
})
export class QuotesModule {}
