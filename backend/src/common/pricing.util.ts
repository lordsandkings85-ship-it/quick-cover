import { randomBytes } from 'crypto';

/**
 * Decimal-safe monetary arithmetic operating strictly in integer paise (INR × 100)
 * so financial breakdowns never accumulate IEEE-754 floating-point drift.
 */
export function toPaise(amountInr: number): number {
  if (!Number.isFinite(amountInr) || amountInr < 0) {
    throw new Error(`Invalid monetary amount: ${amountInr}`);
  }
  return Math.round(amountInr * 100);
}

export function fromPaise(paise: number): string {
  return (paise / 100).toFixed(2);
}

export interface PremiumCalculationInput {
  basePremiumInr: number;
  addOnPremiumInr?: number;
  discountInr?: number;
  gstRatePct: number;
  taxTreatment: string;
}

export interface PremiumCalculationOutput {
  basePremium: string;
  addOnPremium: string;
  discount: string;
  taxableAmount: string;
  gstRatePct: string;
  taxTreatment: string;
  taxAmount: string;
  totalPremium: string;
  currency: 'INR';
  calculationReference: string;
}

export function calculatePremiumDecimal(input: PremiumCalculationInput): PremiumCalculationOutput {
  const basePaise = toPaise(input.basePremiumInr);
  const addOnPaise = toPaise(input.addOnPremiumInr ?? 0);
  const discountPaise = Math.min(basePaise + addOnPaise, toPaise(input.discountInr ?? 0));
  const taxablePaise = Math.max(0, basePaise + addOnPaise - discountPaise);

  if (!Number.isFinite(input.gstRatePct) || input.gstRatePct < 0 || input.gstRatePct > 28) {
    throw new Error(`GST rate out of permitted bounds: ${input.gstRatePct}`);
  }

  // Round tax to nearest paisa using integer math (bps = gstRatePct * 100).
  const rateBps = Math.round(input.gstRatePct * 100);
  const taxPaise = Math.round((taxablePaise * rateBps) / 10000);
  const totalPaise = taxablePaise + taxPaise;

  return {
    basePremium: fromPaise(basePaise),
    addOnPremium: fromPaise(addOnPaise),
    discount: fromPaise(discountPaise),
    taxableAmount: fromPaise(taxablePaise),
    gstRatePct: input.gstRatePct.toFixed(2),
    taxTreatment: input.taxTreatment,
    taxAmount: fromPaise(taxPaise),
    totalPremium: fromPaise(totalPaise),
    currency: 'INR',
    calculationReference: `CALC-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`,
  };
}
