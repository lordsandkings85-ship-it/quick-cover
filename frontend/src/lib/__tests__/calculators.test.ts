import { describe, expect, it } from 'vitest';
import {
  GRATUITY_STATUTORY_CAP,
  calc80D,
  calcBmi,
  calcCompound,
  calcEmi,
  calcEpf,
  calcFd,
  calcGratuity,
  calcHra,
  calcIncomeTax,
  calcLifeCoverNeed,
  calcPpf,
  calcSip,
  formatCompactInr,
  formatInr,
} from '../calculators';

describe('Loan EMI calculator', () => {
  it('computes EMI, total payable and total interest', () => {
    const result = calcEmi(100000, 12, 1);
    expect(result.emi).toBe(8885);
    expect(result.totalPayable).toBe(106619);
    expect(result.totalInterest).toBe(6619);
  });

  it('handles zero interest and zero principal', () => {
    expect(calcEmi(120000, 0, 1)).toEqual({ emi: 10000, totalPayable: 120000, totalInterest: 0 });
    expect(calcEmi(0, 10, 5)).toEqual({ emi: 0, totalPayable: 0, totalInterest: 0 });
    expect(calcEmi(100000, 10, 0)).toEqual({ emi: 0, totalPayable: 0, totalInterest: 0 });
  });
});

describe('Income tax calculator (new regime estimate)', () => {
  it('applies the standard deduction and 87A rebate so income up to ₹12 lakh taxable pays no tax', () => {
    const low = calcIncomeTax(600000);
    expect(low.standardDeduction).toBe(75000);
    expect(low.taxable).toBe(525000);
    expect(low.rebate).toBeGreaterThan(0);
    expect(low.totalTax).toBe(0);

    const threshold = calcIncomeTax(1275000);
    expect(threshold.taxable).toBe(1200000);
    expect(threshold.taxBeforeRebate).toBe(60000);
    expect(threshold.rebate).toBe(60000);
    expect(threshold.totalTax).toBe(0);
  });

  it('applies marginal relief just above ₹12 lakh taxable income', () => {
    const result = calcIncomeTax(1300000);
    expect(result.taxable).toBe(1225000);
    expect(result.taxBeforeRebate).toBe(63750);
    expect(result.rebate).toBe(0);
    // Tax before cess is capped at income above ₹12 lakh (₹25,000) + 4% cess.
    expect(result.cess).toBe(1000);
    expect(result.totalTax).toBe(26000);
    expect(result.effectiveRatePct).toBe(2);
    expect(result.slabBreakdown.length).toBeGreaterThan(0);
  });

  it('computes higher slabs and handles zero income', () => {
    const high = calcIncomeTax(2000000);
    expect(high.taxable).toBe(1925000);
    expect(high.taxBeforeRebate).toBe(185000);
    expect(high.cess).toBe(7400);
    expect(high.totalTax).toBe(192400);

    const zero = calcIncomeTax(0);
    expect(zero.taxable).toBe(0);
    expect(zero.totalTax).toBe(0);
    expect(zero.effectiveRatePct).toBe(0);
  });
});

describe('Section 80D deduction calculator', () => {
  it('caps self and parent premiums and estimates tax saved at the chosen slab', () => {
    const result = calc80D(30000, 60000, true, 30);
    expect(result.selfEligible).toBe(25000);
    expect(result.parentsEligible).toBe(50000);
    expect(result.eligible).toBe(75000);
    expect(result.taxSaved).toBe(22500);
  });

  it('uses the lower cap for non-senior parents and ignores negative inputs', () => {
    const result = calc80D(10000, 60000, false, 20);
    expect(result.selfEligible).toBe(10000);
    expect(result.parentsEligible).toBe(25000);
    expect(result.eligible).toBe(35000);
    expect(result.taxSaved).toBe(7000);
    expect(calc80D(-5, -10, true, 30).eligible).toBe(0);
  });
});

describe('HRA exemption calculator', () => {
  it('takes the least of the three statutory rules for metro cities', () => {
    const result = calcHra(600000, 300000, 240000, true);
    expect(result.rule1).toBe(300000);
    expect(result.rule2).toBe(300000);
    expect(result.rule3).toBe(180000);
    expect(result.exempt).toBe(180000);
    expect(result.taxable).toBe(120000);
  });

  it('uses 40% of basic for non-metro cities', () => {
    const metro = calcHra(600000, 300000, 400000, true);
    const nonMetro = calcHra(600000, 300000, 400000, false);
    expect(metro.exempt).toBe(300000);
    expect(nonMetro.rule2).toBe(240000);
    expect(nonMetro.exempt).toBe(240000);
    expect(nonMetro.taxable).toBe(60000);
  });

  it('never exempts more HRA than received', () => {
    const result = calcHra(1000000, 100000, 500000, true);
    expect(result.exempt).toBe(100000);
    expect(result.taxable).toBe(0);
  });
});

describe('PPF calculator', () => {
  it('caps the yearly contribution at ₹1.5 lakh and builds a yearly schedule', () => {
    const result = calcPpf(200000, 0, 15);
    expect(result.invested).toBe(150000 * 15);
    expect(result.maturity).toBe(150000 * 15);
    expect(result.interest).toBe(0);
    expect(result.schedule).toHaveLength(15);
    expect(result.schedule[14]).toEqual({ year: 15, invested: 2250000, value: 2250000 });
  });

  it('compounds contributions annually at the input rate', () => {
    const result = calcPpf(100000, 7, 2);
    // Year 1: 100000 * 1.07 = 107000; Year 2: (107000 + 100000) * 1.07 = 221490.
    expect(result.schedule[0].value).toBe(107000);
    expect(result.maturity).toBe(221490);
    expect(result.invested).toBe(200000);
    expect(result.interest).toBe(21490);
  });
});

describe('EPF calculator', () => {
  it('splits employee and employer contributions with the EPS wage ceiling', () => {
    const result = calcEpf(50000, 0, 1, 0);
    expect(result.employeeMonthly).toBe(6000);
    expect(result.epsMonthly).toBe(1250);
    expect(result.employerEpfMonthly).toBe(4750);
    expect(result.monthlyIntoEpf).toBe(10750);
    expect(result.totalContributions).toBe(129000);
    expect(result.maturity).toBe(129000);
    expect(result.interest).toBe(0);
    expect(result.schedule).toHaveLength(1);
  });

  it('includes the existing balance and interest in the maturity value', () => {
    const result = calcEpf(20000, 50000, 10, 8.25);
    expect(result.employeeMonthly).toBe(2400);
    expect(result.epsMonthly).toBe(1250);
    expect(result.employerEpfMonthly).toBe(1150);
    expect(result.monthlyIntoEpf).toBe(3550);
    expect(result.totalContributions).toBe(3550 * 12 * 10);
    expect(result.schedule).toHaveLength(10);
    expect(result.maturity).toBe(result.schedule[9].value);
    expect(result.interest).toBe(result.maturity - 50000 - result.totalContributions);
    expect(result.interest).toBeGreaterThan(0);
  });
});

describe('Gratuity calculator', () => {
  it('uses the 15/26 formula and caps the statutory amount', () => {
    const regular = calcGratuity(50000, 10);
    expect(regular.raw).toBe(Math.round((50000 * 15 * 10) / 26));
    expect(regular.payable).toBe(regular.raw);
    expect(regular.capped).toBe(false);

    const capped = calcGratuity(200000, 20);
    expect(capped.capped).toBe(true);
    expect(capped.payable).toBe(GRATUITY_STATUTORY_CAP);
    expect(capped.raw).toBeGreaterThan(GRATUITY_STATUTORY_CAP);
  });

  it('is zero when salary or service is zero', () => {
    expect(calcGratuity(0, 10).payable).toBe(0);
    expect(calcGratuity(50000, 0).payable).toBe(0);
  });
});

describe('SIP calculator', () => {
  it('returns contributions unchanged when the expected return is zero', () => {
    const result = calcSip(10000, 0, 10);
    expect(result.invested).toBe(1200000);
    expect(result.value).toBe(1200000);
    expect(result.gain).toBe(0);
    expect(result.schedule).toHaveLength(10);
    expect(result.schedule[9]).toEqual({ year: 10, invested: 1200000, value: 1200000 });
  });

  it('compounds monthly contributions and matches the final schedule entry', () => {
    const result = calcSip(10000, 12, 10);
    expect(result.schedule).toHaveLength(10);
    expect(result.value).toBe(result.schedule[9].value);
    expect(result.gain).toBe(result.value - result.invested);
    expect(result.value).toBeGreaterThan(2000000);
    expect(result.invested).toBe(1200000);
  });
});

describe('FD and compound interest calculators', () => {
  it('compounds quarterly for the FD calculator', () => {
    const fd = calcFd(100000, 8, 2);
    const expected = Math.round(100000 * Math.pow(1 + 0.08 / 4, 4 * 2));
    expect(fd.maturity).toBe(expected);
    expect(fd.interest).toBe(expected - 100000);
    expect(fd.schedule).toHaveLength(2);
    expect(fd.schedule[1].value).toBe(expected);
  });

  it('supports different compounding frequencies and zero years', () => {
    const annually = calcCompound(100000, 10, 2, 1);
    const monthly = calcCompound(100000, 10, 2, 12);
    expect(annually.maturity).toBe(121000);
    expect(monthly.maturity).toBeGreaterThan(annually.maturity);
    expect(calcCompound(50000, 10, 0, 4)).toEqual({ maturity: 50000, interest: 0, schedule: [] });
  });
});

describe('Life cover need calculator', () => {
  it('combines income replacement, liabilities and savings, then deducts existing cover', () => {
    const result = calcLifeCoverNeed(1200000, 2000000, 3000000, 1000000);
    expect(result.incomeCover).toBe(12000000);
    expect(result.totalNeed).toBe(13000000);
    expect(result.additionalCover).toBe(10000000);
    expect(result.recommendedLakhs).toBe(130);
  });

  it('floors and caps the recommended cover between ₹25 lakh and ₹500 lakh', () => {
    expect(calcLifeCoverNeed(0, 0, 0, 0).recommendedLakhs).toBe(25);
    expect(calcLifeCoverNeed(100000000, 0, 0, 0).recommendedLakhs).toBe(500);
  });
});

describe('BMI and number formatting helpers', () => {
  it('classifies BMI bands and handles empty input', () => {
    expect(calcBmi(170, 65)).toEqual({ bmi: 22.5, category: 'Normal weight' });
    expect(calcBmi(170, 45).category).toBe('Underweight');
    expect(calcBmi(170, 80).category).toBe('Overweight');
    expect(calcBmi(170, 95).category).toBe('Obese');
    expect(calcBmi(0, 65)).toEqual({ bmi: 0, category: 'Enter height and weight' });
  });

  it('formats Indian rupees and compact values', () => {
    expect(formatInr(1234567)).toBe('₹12,34,567');
    expect(formatInr(1234.6)).toBe('₹1,235');
    expect(formatCompactInr(12500000)).toBe('₹1.25 Cr');
    expect(formatCompactInr(250000)).toBe('₹2.5 L');
    expect(formatCompactInr(1500)).toBe('₹1.5k');
    expect(formatCompactInr(500)).toBe('₹500');
    expect(formatCompactInr(Number.POSITIVE_INFINITY)).toBe('₹0');
  });
});
