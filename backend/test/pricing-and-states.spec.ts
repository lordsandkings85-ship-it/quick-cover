import { calculatePremiumDecimal, toPaise, fromPaise } from '../src/common/pricing.util';
import {
  assertTransition,
  PAYMENT_TRANSITIONS,
  POLICY_TRANSITIONS,
  PROPOSAL_TRANSITIONS,
  QUOTE_TRANSITIONS,
} from '../src/common/state-machines';
import { detectAllowedFileSignature, withBoundedRetry } from '../src/common/reliability.util';

describe('Phase 7 backend domain & reliability tests', () => {
  describe('decimal pricing arithmetic (integer paise)', () => {
    it('computes exact INR totals without IEEE-754 float drift', () => {
      const calc = calculatePremiumDecimal({
        basePremiumInr: 1000.1,
        addOnPremiumInr: 200.2,
        discountInr: 0,
        gstRatePct: 18,
        taxTreatment: 'MOTOR_GST_18',
      });
      expect(calc.basePremium).toBe('1000.10');
      expect(calc.addOnPremium).toBe('200.20');
      expect(calc.taxableAmount).toBe('1200.30');
      expect(calc.taxAmount).toBe('216.05');
      expect(calc.totalPremium).toBe('1416.35');
      expect(calc.currency).toBe('INR');
      expect(calc.calculationReference).toMatch(/^CALC-\d{4}-/);
    });

    it('rejects negative values and out-of-range GST rates', () => {
      expect(() => toPaise(-1)).toThrow();
      expect(fromPaise(12345)).toBe('123.45');
      expect(() =>
        calculatePremiumDecimal({ basePremiumInr: 1000, gstRatePct: 40, taxTreatment: 'INVALID' }),
      ).toThrow();
    });
  });

  describe('lifecycle state machines', () => {
    it('allows valid transitions and blocks illegal jumps', () => {
      expect(() => assertTransition('quote', QUOTE_TRANSITIONS, 'DRAFT', 'PENDING_VALIDATION')).not.toThrow();
      expect(() => assertTransition('quote', QUOTE_TRANSITIONS, 'EXPIRED', 'PROCESSING')).toThrow();

      expect(() => assertTransition('proposal', PROPOSAL_TRANSITIONS, 'APPROVED', 'PAYMENT_PENDING')).not.toThrow();
      expect(() => assertTransition('proposal', PROPOSAL_TRANSITIONS, 'REJECTED', 'APPROVED')).toThrow();

      expect(() => assertTransition('payment', PAYMENT_TRANSITIONS, 'AUTHORIZED', 'CAPTURED')).not.toThrow();
      expect(() => assertTransition('payment', PAYMENT_TRANSITIONS, 'FAILED', 'CAPTURED')).toThrow();

      expect(() => assertTransition('policy', POLICY_TRANSITIONS, 'PENDING_ISSUANCE', 'ISSUED')).not.toThrow();
      expect(() => assertTransition('policy', POLICY_TRANSITIONS, 'EXPIRED', 'ACTIVE')).toThrow();
    });
  });

  describe('file signature verification & retry bounds', () => {
    it('detects PDF, PNG, JPEG headers and rejects spoofed bytes', () => {
      expect(detectAllowedFileSignature(Buffer.from([0x25, 0x50, 0x44, 0x46]))?.mime).toBe('application/pdf');
      expect(detectAllowedFileSignature(Buffer.from([0x89, 0x50, 0x4e, 0x47]))?.mime).toBe('image/png');
      expect(detectAllowedFileSignature(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))?.mime).toBe('image/jpeg');
      expect(detectAllowedFileSignature(Buffer.from('MZ\x90\x00'))).toBeNull();
    });

    it('retries transient failures up to maxAttempts', async () => {
      let calls = 0;
      const out = await withBoundedRetry(
        async () => {
          calls += 1;
          if (calls < 3) throw new Error('transient');
          return 'ok';
        },
        { maxAttempts: 3, baseDelayMs: 5, maxDelayMs: 10 },
      );
      expect(out).toBe('ok');
      expect(calls).toBe(3);
    });
  });
});
