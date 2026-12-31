import { describe, it, expect } from 'vitest';
import {
  parseIndianVehiclePlate,
  parseIndianPAN,
  decodeIndianPincode,
  isValidIndianMobile,
} from '../validators';
import { MOTOR_ADDONS, QUOTE_DISCLAIMER, calculateQuotes, type QuoteInputs } from '../quoteEngine';
import { escapeHtml } from '../security';
import type { ProductTabId } from '../../data/insuranceData';

describe('Indian format validators', () => {
  it('parses standard Indian vehicle plate', () => {
    const res = parseIndianVehiclePlate('ka04dk8337');
    expect(res?.valid).toBe(true);
    expect(res?.stateName).toBe('Karnataka');
    expect(res?.rtoCode).toBe('04');
    expect(res?.formatted).toBe('KA-04-DK-8337');
  });

  it('parses Bharat (BH) series plate', () => {
    const res = parseIndianVehiclePlate('22BH1234AA');
    expect(res?.stateCode).toBe('BH');
    expect(res?.formatted).toBe('22-BH-1234-AA');
  });

  it('rejects invalid plate', () => {
    expect(parseIndianVehiclePlate('ZZ99XX1234')).toBeNull();
  });

  it('validates PAN and decodes entity type', () => {
    expect(parseIndianPAN('ABCPZ1234K')?.entityType).toBe('Individual / Personal');
    expect(parseIndianPAN('ABCFZ1234K')?.entityType).toBe('Partnership Firm / LLP');
    expect(parseIndianPAN('ABCCZ1234K')?.entityType).toBe('Company');
    expect(parseIndianPAN('12345')).toBeNull();
  });

  it('decodes PIN code postal region', () => {
    expect(decodeIndianPincode('560001')?.region).toContain('Karnataka');
    expect(decodeIndianPincode('000123')).toBeNull();
  });

  it('validates Indian mobile numbers', () => {
    expect(isValidIndianMobile('9876543210')).toBe(true);
    expect(isValidIndianMobile('1234567890')).toBe(false);
  });
});

describe('Quote engine', () => {
  it('computes car quotes with NCB discount and 18% GST', () => {
    const plans = calculateQuotes({
      tab: 'car',
      identifier: 'KA-04-DK-8337',
      mobile: '9876543210',
      vehicleAgeYears: 2,
      ncbPct: 50,
      selectedAddons: ['zdep'],
    });
    expect(plans).toHaveLength(3);
    const comp = plans.find((p) => p.id === 'standard')!;
    expect(comp.ncbDiscount).toBeGreaterThan(0);
    expect(comp.gstPct).toBe(18);
    expect(comp.totalPremium).toBe(comp.basePremium - comp.ncbDiscount + comp.addonTotal + comp.gstAmount);
  });

  it('computes health quotes with the assumed 18% GST applied to the monthly premium', () => {
    const plans = calculateQuotes({
      tab: 'health',
      identifier: '560001',
      mobile: '9876543210',
      members: ['Self', 'Spouse'],
    });
    expect(plans).toHaveLength(3);
    expect(plans.every((p) => p.gstPct === 18)).toBe(true);
    expect(plans.every((p) => p.gstAmount === Math.round(p.basePremium * 0.18))).toBe(true);
    expect(plans.every((p) => p.totalPremium === p.basePremium + p.gstAmount)).toBe(true);
    expect(plans.every((p) => p.billingCycle === 'mo')).toBe(true);
    expect(plans.find((p) => p.id === 'base')?.basePremium).toBe(490 + 320);
  });

  it('applies every motor add-on only once and taxes the discounted taxable premium', () => {
    const plans = calculateQuotes({
      tab: 'car',
      identifier: 'KA-04-DK-8337',
      mobile: '9876543210',
      vehicleAgeYears: 2,
      ncbPct: 50,
      selectedAddons: MOTOR_ADDONS.map((addon) => addon.id),
    });
    const addonSum = MOTOR_ADDONS.reduce((sum, addon) => sum + addon.price, 0);
    const standard = plans.find((p) => p.id === 'standard')!;
    const plus = plans.find((p) => p.id === 'plus')!;
    // odBase = round(6200 * (1 - 2 * 0.08)) = 5208; 50% NCB = 2604; TP base = 3416.
    expect(standard.basePremium).toBe(5208 + 3416);
    expect(standard.ncbDiscount).toBe(2604);
    expect(standard.addonTotal).toBe(addonSum);
    expect(standard.gstAmount).toBe(Math.round((standard.basePremium - standard.ncbDiscount + addonSum) * 0.18));
    expect(plus.addonTotal).toBe(addonSum + 450);
    expect(plans.filter((p) => p.recommended)).toHaveLength(1);
    expect(plans.find((p) => p.recommended)?.id).toBe('standard');
    expect(QUOTE_DISCLAIMER).toMatch(/Indicative estimate only/i);
  });

  it('returns three coherent, taxed plans for every quote category', () => {
    const inputs: Record<ProductTabId, QuoteInputs> = {
      car: { tab: 'car', identifier: 'KA-04-DK-8337', mobile: '9876543210' },
      bike: { tab: 'bike', identifier: 'KA-04-DK-8337', mobile: '9876543210' },
      renewals: { tab: 'renewals', identifier: 'KA-04-DK-8337', mobile: '9876543210' },
      health: { tab: 'health', identifier: '560001', mobile: '9876543210', members: ['Self'] },
      life: { tab: 'life', identifier: 'Life', mobile: '9876543210', lifeAge: 30, lifeCoverLakhs: 100 },
      travel: { tab: 'travel', identifier: 'Trip', mobile: '9876543210', tripDays: 7, destination: 'India' },
      home: { tab: 'home', identifier: '560001', mobile: '9876543210', homeValueLakhs: 50 },
      business: { tab: 'business', identifier: 'GSTIN', mobile: '9876543210', businessTurnoverLakhs: 50 },
    };

    for (const tab of Object.keys(inputs) as ProductTabId[]) {
      const plans = calculateQuotes(inputs[tab]);
      expect(plans, tab).toHaveLength(3);
      expect(plans.map((p) => p.id), tab).toEqual(['base', 'standard', 'plus']);
      expect(plans.filter((p) => p.recommended), tab).toHaveLength(1);
      for (const plan of plans) {
        expect(plan.gstPct, `${tab}:${plan.id}`).toBe(18);
        expect(plan.gstAmount, `${tab}:${plan.id}`).toBe(
          Math.round(Math.max(0, plan.basePremium - plan.ncbDiscount + plan.addonTotal) * 0.18),
        );
        expect(plan.totalPremium, `${tab}:${plan.id}`).toBe(
          plan.basePremium - plan.ncbDiscount + plan.addonTotal + plan.gstAmount,
        );
        expect(plan.totalPremium, `${tab}:${plan.id}`).toBeGreaterThan(0);
        expect(plan.features.length, `${tab}:${plan.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('clamps age, NCB and cover inputs safely to supported indicative bands', () => {
    const bike = calculateQuotes({
      tab: 'bike',
      identifier: 'KA-04-DK-8337',
      mobile: '9876543210',
      vehicleAgeYears: 99,
      ncbPct: 999,
    });
    const bikePlus = bike.find((p) => p.id === 'plus')!;
    // Age clamps to 15 → depFactor floor 0.35; NCB clamps to 90%.
    expect(bikePlus.sumInsuredLabel).toContain('0.3');
    expect(bike.find((p) => p.id === 'standard')?.features.join(' ')).toContain('90% NCB');

    const minLife = calculateQuotes({ tab: 'life', identifier: 'Life', mobile: '9876543210', lifeAge: 10, lifeCoverLakhs: 1 });
    const maxLife = calculateQuotes({ tab: 'life', identifier: 'Life', mobile: '9876543210', lifeAge: 99, lifeCoverLakhs: 9999 });
    expect(minLife.find((p) => p.id === 'standard')?.sumInsuredLabel).toBe('₹25 Lakh life cover');
    expect(maxLife.find((p) => p.id === 'standard')?.sumInsuredLabel).toBe('₹500 Lakh life cover');

    const homeLow = calculateQuotes({ tab: 'home', identifier: 'Home', mobile: '9876543210', homeValueLakhs: 1 });
    const homeHigh = calculateQuotes({ tab: 'home', identifier: 'Home', mobile: '9876543210', homeValueLakhs: 9999 });
    expect(homeLow.find((p) => p.id === 'standard')?.sumInsuredLabel).toBe('₹10L total');
    expect(homeHigh.find((p) => p.id === 'standard')?.sumInsuredLabel).toBe('₹250L total');
  });

  it('reflects life tobacco usage, travel region and business turnover in the estimate', () => {
    const nonTobacco = calculateQuotes({ tab: 'life', identifier: 'Life', mobile: '9876543210', lifeAge: 35, lifeCoverLakhs: 100, lifeTobacco: false });
    const tobacco = calculateQuotes({ tab: 'life', identifier: 'Life', mobile: '9876543210', lifeAge: 35, lifeCoverLakhs: 100, lifeTobacco: true });
    expect(tobacco[1].basePremium).toBeGreaterThan(nonTobacco[1].basePremium);

    const domestic = calculateQuotes({ tab: 'travel', identifier: 'Trip', mobile: '9876543210', tripDays: 10, destination: 'India' });
    const usa = calculateQuotes({ tab: 'travel', identifier: 'Trip', mobile: '9876543210', tripDays: 10, destination: 'USA' });
    expect(usa[1].basePremium).toBeGreaterThan(domestic[1].basePremium);

    const small = calculateQuotes({ tab: 'business', identifier: 'Biz', mobile: '9876543210', businessTurnoverLakhs: 5 });
    const large = calculateQuotes({ tab: 'business', identifier: 'Biz', mobile: '9876543210', businessTurnoverLakhs: 500 });
    expect(large[1].basePremium).toBeGreaterThan(small[1].basePremium);
  });
});

describe('Security helpers', () => {
  it('escapes HTML special characters', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  });
});
