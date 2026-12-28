/**
 * Pure calculation helpers for the public calculators.
 * Every function is deterministic and dependency-free so it can be unit tested
 * and reused across the UI. All figures are planning estimates only.
 */

export interface YearPoint {
  year: number;
  invested: number;
  value: number;
}

/* ------------------------------ Loan EMI -------------------------------- */

export interface EmiResult {
  emi: number;
  totalPayable: number;
  totalInterest: number;
}

export function calcEmi(principal: number, annualRatePct: number, years: number): EmiResult {
  const p = Math.max(0, principal);
  const n = Math.max(0, Math.round(years * 12));
  const r = Math.max(0, annualRatePct) / 12 / 100;
  if (p === 0 || n === 0) return { emi: 0, totalPayable: 0, totalInterest: 0 };
  const emi = r === 0 ? p / n : (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayable = emi * n;
  return {
    emi: Math.round(emi),
    totalPayable: Math.round(totalPayable),
    totalInterest: Math.round(totalPayable - p),
  };
}

/* ----------------------------- Income tax ------------------------------- */

export interface IncomeTaxResult {
  gross: number;
  standardDeduction: number;
  taxable: number;
  taxBeforeRebate: number;
  rebate: number;
  cess: number;
  totalTax: number;
  effectiveRatePct: number;
  slabBreakdown: { label: string; taxableInSlab: number; tax: number }[];
}

const NEW_REGIME_SLABS: { upTo: number; rate: number; label: string }[] = [
  { upTo: 400000, rate: 0, label: 'Up to ₹4 lakh' },
  { upTo: 800000, rate: 0.05, label: '₹4–8 lakh' },
  { upTo: 1200000, rate: 0.1, label: '₹8–12 lakh' },
  { upTo: 1600000, rate: 0.15, label: '₹12–16 lakh' },
  { upTo: 2000000, rate: 0.2, label: '₹16–20 lakh' },
  { upTo: 2400000, rate: 0.25, label: '₹20–24 lakh' },
  { upTo: Infinity, rate: 0.3, label: 'Above ₹24 lakh' },
];

/**
 * New tax regime estimate for individuals below 60 (FY 2025-26 / AY 2026-27
 * slabs as per Finance Act 2025): standard deduction ₹75,000, section 87A
 * rebate up to ₹60,000 for taxable income up to ₹12,00,000 with marginal
 * relief, and 4% health & education cess. Verify against the current Finance
 * Act before relying on the result.
 */
export function calcIncomeTax(grossIncome: number): IncomeTaxResult {
  const gross = Math.max(0, grossIncome);
  const standardDeduction = Math.min(75000, gross);
  const taxable = Math.max(0, gross - standardDeduction);

  let previous = 0;
  let taxBeforeRebate = 0;
  const slabBreakdown: IncomeTaxResult['slabBreakdown'] = [];
  for (const slab of NEW_REGIME_SLABS) {
    const taxableInSlab = Math.max(0, Math.min(taxable, slab.upTo) - previous);
    const tax = taxableInSlab * slab.rate;
    if (taxableInSlab > 0) slabBreakdown.push({ label: slab.label, taxableInSlab, tax: Math.round(tax) });
    taxBeforeRebate += tax;
    previous = slab.upTo;
    if (taxable <= slab.upTo) break;
  }

  let taxAfterRebate: number;
  let rebate = 0;
  if (taxable <= 1200000) {
    rebate = Math.min(taxBeforeRebate, 60000);
    taxAfterRebate = Math.max(0, taxBeforeRebate - rebate);
  } else {
    // Marginal relief keeps tax payable at or below income above ₹12 lakh.
    taxAfterRebate = Math.min(taxBeforeRebate, taxable - 1200000);
  }
  const cess = taxAfterRebate * 0.04;
  const totalTax = Math.round(taxAfterRebate + cess);
  return {
    gross,
    standardDeduction,
    taxable,
    taxBeforeRebate: Math.round(taxBeforeRebate),
    rebate: Math.round(rebate),
    cess: Math.round(cess),
    totalTax,
    effectiveRatePct: gross > 0 ? Number(((totalTax / gross) * 100).toFixed(2)) : 0,
    slabBreakdown,
  };
}

/* ------------------------- Section 80D deduction ------------------------ */

export interface Ded80DResult {
  selfEligible: number;
  parentsEligible: number;
  eligible: number;
  taxSaved: number;
}

export function calc80D(
  selfPremium: number,
  parentPremium: number,
  seniorParents: boolean,
  taxSlabPct: number,
): Ded80DResult {
  const selfEligible = Math.min(Math.max(0, selfPremium), 25000);
  const parentCap = seniorParents ? 50000 : 25000;
  const parentsEligible = Math.min(Math.max(0, parentPremium), parentCap);
  const eligible = selfEligible + parentsEligible;
  const slab = Math.max(0, Math.min(40, taxSlabPct)) / 100;
  // Surcharge and cess ignored for simplicity; this is the base slab benefit.
  return { selfEligible, parentsEligible, eligible, taxSaved: Math.round(eligible * slab) };
}

/* ------------------------------ HRA exemption --------------------------- */

export interface HraResult {
  rule1: number;
  rule2: number;
  rule3: number;
  exempt: number;
  taxable: number;
}

export function calcHra(
  annualBasic: number,
  annualHraReceived: number,
  annualRent: number,
  metro: boolean,
): HraResult {
  const basic = Math.max(0, annualBasic);
  const hra = Math.max(0, annualHraReceived);
  const rent = Math.max(0, annualRent);
  const rule1 = hra;
  const rule2 = basic * (metro ? 0.5 : 0.4);
  const rule3 = Math.max(0, rent - basic * 0.1);
  const exempt = Math.max(0, Math.min(rule1, rule2, rule3));
  return {
    rule1,
    rule2,
    rule3,
    exempt: Math.round(exempt),
    taxable: Math.round(Math.max(0, hra - exempt)),
  };
}

/* ---------------------------- PPF maturity ------------------------------ */

export interface PpfResult {
  invested: number;
  maturity: number;
  interest: number;
  schedule: YearPoint[];
}

export function calcPpf(yearlyContribution: number, annualRatePct: number, years: number): PpfResult {
  const p = Math.min(150000, Math.max(0, yearlyContribution));
  const r = Math.max(0, annualRatePct) / 100;
  const n = Math.max(1, Math.min(50, Math.round(years)));
  const schedule: YearPoint[] = [];
  let balance = 0;
  let invested = 0;
  for (let y = 1; y <= n; y++) {
    invested += p;
    // Contribution at the start of each financial year; annual compounding.
    balance = (balance + p) * (1 + r);
    schedule.push({ year: y, invested: Math.round(invested), value: Math.round(balance) });
  }
  const maturity = Math.round(balance);
  return { invested: Math.round(invested), maturity, interest: maturity - Math.round(invested), schedule };
}

/* ------------------------------ EPF corpus ------------------------------ */

export interface EpfResult {
  employeeMonthly: number;
  employerEpfMonthly: number;
  epsMonthly: number;
  monthlyIntoEpf: number;
  totalContributions: number;
  interest: number;
  maturity: number;
  schedule: YearPoint[];
}

export function calcEpf(
  monthlyBasicDa: number,
  existingBalance: number,
  years: number,
  annualRatePct: number,
): EpfResult {
  const basic = Math.max(0, monthlyBasicDa);
  const existing = Math.max(0, existingBalance);
  const r = Math.max(0, annualRatePct) / 100;
  const n = Math.max(1, Math.min(40, Math.round(years)));

  const employeeMonthly = Math.round(basic * 0.12);
  const epsMonthly = Math.min(1250, Math.round(basic * 0.0833));
  const employerEpfMonthly = Math.max(0, Math.round(basic * 0.12) - epsMonthly);
  const monthlyIntoEpf = employeeMonthly + employerEpfMonthly;

  let balance = existing;
  const schedule: YearPoint[] = [];
  const monthlyRate = r / 12;
  for (let y = 1; y <= n; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + monthlyIntoEpf;
    }
    const invested = existing + monthlyIntoEpf * 12 * y;
    schedule.push({ year: y, invested: Math.round(invested), value: Math.round(balance) });
  }
  const totalContributions = Math.round(monthlyIntoEpf * 12 * n);
  const maturity = Math.round(balance);
  return {
    employeeMonthly,
    employerEpfMonthly,
    epsMonthly,
    monthlyIntoEpf,
    totalContributions,
    interest: Math.max(0, maturity - Math.round(existing) - totalContributions),
    maturity,
    schedule,
  };
}

/* ------------------------------ Gratuity -------------------------------- */

export interface GratuityResult {
  raw: number;
  payable: number;
  capped: boolean;
}

export const GRATUITY_STATUTORY_CAP = 2000000;

export function calcGratuity(lastMonthlyBasicDa: number, yearsOfService: number): GratuityResult {
  const salary = Math.max(0, lastMonthlyBasicDa);
  const years = Math.max(0, yearsOfService);
  const raw = Math.round((salary * 15 * years) / 26);
  const capped = raw > GRATUITY_STATUTORY_CAP;
  return { raw, payable: Math.min(raw, GRATUITY_STATUTORY_CAP), capped };
}

/* -------------------------------- SIP ----------------------------------- */

export interface SipResult {
  invested: number;
  value: number;
  gain: number;
  schedule: YearPoint[];
}

export function calcSip(monthlyAmount: number, annualReturnPct: number, years: number): SipResult {
  const p = Math.max(0, monthlyAmount);
  const r = Math.max(0, annualReturnPct) / 100;
  const n = Math.max(1, Math.min(50, Math.round(years)));
  const i = r / 12;
  const schedule: YearPoint[] = [];
  let invested = 0;
  let value = 0;
  for (let y = 1; y <= n; y++) {
    for (let m = 0; m < 12; m++) {
      value = (value + p) * (1 + i);
      invested += p;
    }
    schedule.push({ year: y, invested: Math.round(invested), value: Math.round(value) });
  }
  const finalValue = Math.round(value);
  const finalInvested = Math.round(invested);
  return { invested: finalInvested, value: finalValue, gain: finalValue - finalInvested, schedule };
}

/* --------------------- Fixed deposit / compound interest ---------------- */

export interface CompoundResult {
  maturity: number;
  interest: number;
  schedule: YearPoint[];
}

export function calcCompound(
  principal: number,
  annualRatePct: number,
  years: number,
  timesPerYear: number,
): CompoundResult {
  const p = Math.max(0, principal);
  const r = Math.max(0, annualRatePct) / 100;
  const n = Math.max(0, Math.min(50, years));
  const freq = Math.max(1, Math.round(timesPerYear));
  const schedule: YearPoint[] = [];
  for (let y = 1; y <= Math.floor(n); y++) {
    schedule.push({
      year: y,
      invested: Math.round(p),
      value: Math.round(p * Math.pow(1 + r / freq, freq * y)),
    });
  }
  const maturity = Math.round(p * Math.pow(1 + r / freq, freq * n));
  return { maturity, interest: maturity - Math.round(p), schedule };
}

export function calcFd(principal: number, annualRatePct: number, years: number): CompoundResult {
  return calcCompound(principal, annualRatePct, years, 4);
}

/* -------------------------- Life cover need ----------------------------- */

export interface LifeCoverNeedResult {
  incomeCover: number;
  liabilities: number;
  existingCover: number;
  savings: number;
  totalNeed: number;
  additionalCover: number;
  recommendedLakhs: number;
}

export function calcLifeCoverNeed(
  annualIncome: number,
  liabilities: number,
  existingCover: number,
  savings: number,
): LifeCoverNeedResult {
  const income = Math.max(0, annualIncome);
  const incomeCover = income * 10;
  const totalNeed = Math.max(0, incomeCover + Math.max(0, liabilities) - Math.max(0, savings));
  const additionalCover = Math.max(0, totalNeed - Math.max(0, existingCover));
  const recommendedLakhs = Math.max(25, Math.min(500, Math.ceil(totalNeed / 500000) * 5));
  return {
    incomeCover,
    liabilities: Math.max(0, liabilities),
    existingCover: Math.max(0, existingCover),
    savings: Math.max(0, savings),
    totalNeed,
    additionalCover,
    recommendedLakhs,
  };
}

/* -------------------------------- BMI ----------------------------------- */

export function calcBmi(heightCm: number, weightKg: number): { bmi: number; category: string } {
  const h = Math.max(0, heightCm) / 100;
  const w = Math.max(0, weightKg);
  const bmi = h > 0 ? Number((w / (h * h)).toFixed(1)) : 0;
  const category =
    bmi === 0
      ? 'Enter height and weight'
      : bmi < 18.5
        ? 'Underweight'
        : bmi < 25
          ? 'Normal weight'
          : bmi < 30
            ? 'Overweight'
            : 'Obese';
  return { bmi, category };
}

/* --------------------------- Formatting helpers ------------------------- */

export function formatInr(value: number, fractionDigits = 0): string {
  return `₹${Math.round(value).toLocaleString('en-IN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}`;
}

export function formatCompactInr(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  const abs = Math.abs(value);
  if (abs >= 10000000) return `₹${(value / 10000000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`;
  if (abs >= 100000) return `₹${(value / 100000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} L`;
  if (abs >= 1000) return `₹${(value / 1000).toLocaleString('en-IN', { maximumFractionDigits: 1 })}k`;
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}
