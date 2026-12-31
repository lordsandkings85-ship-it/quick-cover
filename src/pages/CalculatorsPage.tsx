import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TextDecode } from '../components/motion/MotionPrimitives';
import { useSubpageScrollMotion } from '../components/motion/GsapMotion';
import {
  ArrowRight,
  Bike,
  Calculator,
  Car,
  Check,
  Coins,
  FileText,
  HeartPulse,
  Home as HomeIcon,
  IndianRupee,
  Info,
  Landmark,
  Percent,
  PiggyBank,
  Receipt,
  Scale,
  Search,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageHero } from '../components/PageHeader';
import {
  BmiGauge,
  DonutBreakdownChart,
  GrowthProjectionChart,
  SimpleBarChart,
} from '../components/Charts';
import {
  BentoCard,
  Checkbox,
  EmptyState,
  OutlineButton,
  PrimaryButton,
  SectionHeading,
  SelectInput,
  TextInput,
} from '../components/ui';
import type { PageRoute } from '../components/AppShell';
import {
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
  GRATUITY_STATUTORY_CAP,
} from '../lib/calculators';
import { calculateQuotes, MOTOR_ADDONS, QUOTE_DISCLAIMER } from '../lib/quoteEngine';
import { escapeHtml } from '../lib/security';
import { openPrintableDocument } from '../lib/store';

/* -------------------------------------------------------------------------- */
/*  Types & directory metadata                                                */
/* -------------------------------------------------------------------------- */

type CalcCategory = 'Insurance' | 'Loans' | 'Tax' | 'Retirement' | 'Savings & Investments';

type CalcId =
  | 'car-premium'
  | 'bike-premium'
  | 'health-cover'
  | 'term'
  | 'emi'
  | 'income'
  | 'tax80d'
  | 'hra'
  | 'epf'
  | 'ppf'
  | 'gratuity'
  | 'sip'
  | 'fd'
  | 'compound';

type ToolId = 'bmi' | 'rent' | 'invoice';
type ActiveId = CalcId | ToolId;

interface CalculatorMeta {
  id: CalcId;
  title: string;
  shortTitle: string;
  category: CalcCategory;
  description: string;
  icon: LucideIcon;
  keywords: string;
}

const CALCULATORS: CalculatorMeta[] = [
  {
    id: 'car-premium',
    title: 'Car Premium Estimator',
    shortTitle: 'Car Premium',
    category: 'Insurance',
    description: 'Indicative comprehensive and third-party car premiums by vehicle age, NCB and add-ons.',
    icon: Car,
    keywords: 'car motor comprehensive third party ncb idv add-ons',
  },
  {
    id: 'bike-premium',
    title: 'Bike Premium Estimator',
    shortTitle: 'Bike Premium',
    category: 'Insurance',
    description: 'Indicative two-wheeler premiums with NCB and optional motor add-ons.',
    icon: Bike,
    keywords: 'bike two wheeler scooter motor third party comprehensive ncb',
  },
  {
    id: 'health-cover',
    title: 'Health Cover Estimator',
    shortTitle: 'Health Cover',
    category: 'Insurance',
    description: 'Estimate an indicative monthly health premium and check whether your cover is adequate.',
    icon: HeartPulse,
    keywords: 'health mediclaim family floater sum insured hospital premium',
  },
  {
    id: 'term',
    title: 'Term Insurance Calculator',
    shortTitle: 'Term Insurance',
    category: 'Insurance',
    description: 'Work out how much life cover your family needs and the indicative monthly term premium.',
    icon: ShieldCheck,
    keywords: 'term life insurance cover income replacement premium nominee',
  },
  {
    id: 'emi',
    title: 'Loan EMI Calculator',
    shortTitle: 'Loan EMI',
    category: 'Loans',
    description: 'Monthly EMI, total interest and total repayment for any loan amount, rate and tenure.',
    icon: Landmark,
    keywords: 'emi loan home car personal interest principal tenure',
  },
  {
    id: 'income',
    title: 'Income Tax Calculator',
    shortTitle: 'Income Tax',
    category: 'Tax',
    description: 'Estimate tax under the new regime for FY 2025-26 with rebate, marginal relief and cess.',
    icon: Percent,
    keywords: 'income tax slab new regime rebate 87a cess salary',
  },
  {
    id: 'tax80d',
    title: 'Section 80D Calculator',
    shortTitle: '80D Deduction',
    category: 'Tax',
    description: 'Health insurance premium deduction for self, family and parents, and the tax it can save.',
    icon: Receipt,
    keywords: '80d health premium deduction tax parents senior citizen',
  },
  {
    id: 'hra',
    title: 'HRA Exemption Calculator',
    shortTitle: 'HRA Exemption',
    category: 'Tax',
    description: 'Compute the exempt portion of House Rent Allowance using the three statutory rules.',
    icon: HomeIcon,
    keywords: 'hra house rent allowance exemption salary basic metro rent',
  },
  {
    id: 'epf',
    title: 'EPF Calculator',
    shortTitle: 'EPF Corpus',
    category: 'Retirement',
    description: 'Project your Employees’ Provident Fund corpus from monthly contributions and interest.',
    icon: PiggyBank,
    keywords: 'epf provident fund retirement pf employee employer eps',
  },
  {
    id: 'ppf',
    title: 'PPF Calculator',
    shortTitle: 'PPF Maturity',
    category: 'Retirement',
    description: 'Estimate Public Provident Fund maturity with yearly deposits and compounded interest.',
    icon: Wallet,
    keywords: 'ppf public provident fund 15 years maturity interest tax free',
  },
  {
    id: 'gratuity',
    title: 'Gratuity Calculator',
    shortTitle: 'Gratuity',
    category: 'Retirement',
    description: 'Estimate gratuity payable under the statutory formula, including the ₹20 lakh ceiling.',
    icon: Coins,
    keywords: 'gratuity retirement basic da service years statutory cap',
  },
  {
    id: 'sip',
    title: 'SIP Calculator',
    shortTitle: 'SIP Returns',
    category: 'Savings & Investments',
    description: 'Project the future value of a monthly Systematic Investment Plan and its gains.',
    icon: TrendingUp,
    keywords: 'sip mutual fund systematic investment plan returns compounding',
  },
  {
    id: 'fd',
    title: 'FD Calculator',
    shortTitle: 'FD Maturity',
    category: 'Savings & Investments',
    description: 'Fixed deposit maturity value with quarterly compounding and interest earned.',
    icon: IndianRupee,
    keywords: 'fd fixed deposit maturity interest bank quarterly compounding',
  },
  {
    id: 'compound',
    title: 'Compound Interest Calculator',
    shortTitle: 'Compound Interest',
    category: 'Savings & Investments',
    description: 'See how any principal grows with your chosen rate, tenure and compounding frequency.',
    icon: Calculator,
    keywords: 'compound interest principal rate frequency growth investment',
  },
];

const CALC_CATEGORIES: CalcCategory[] = ['Insurance', 'Loans', 'Tax', 'Retirement', 'Savings & Investments'];

const TOOLS: { id: ToolId; title: string; description: string; icon: LucideIcon }[] = [
  { id: 'bmi', title: 'BMI Check', description: 'Body mass index from height and weight.', icon: Scale },
  { id: 'rent', title: 'Rent Receipt', description: 'Generate a printable rent receipt.', icon: FileText },
  { id: 'invoice', title: 'Invoice Tool', description: 'Create a GST invoice with tax breakdown.', icon: Receipt },
];

const TOOL_META: Record<ToolId, { title: string; description: string }> = {
  bmi: {
    title: 'BMI Check',
    description: 'A quick body mass index screening indicator from your height and weight. Not a medical diagnosis.',
  },
  rent: {
    title: 'Rent Receipt',
    description: 'Fill in the details and print or save a clean rent receipt as a PDF.',
  },
  invoice: {
    title: 'Invoice Tool',
    description: 'Prepare a simple tax invoice with taxable value, GST and total payable, ready to print or save as PDF.',
  },
};

const ALL_META: Record<ActiveId, { title: string; description: string }> = {
  ...Object.fromEntries(CALCULATORS.map((c) => [c.id, { title: c.title, description: c.description }])),
  ...TOOL_META,
} as Record<ActiveId, { title: string; description: string }>;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

/* -------------------------------------------------------------------------- */
/*  Shared building blocks                                                    */
/* -------------------------------------------------------------------------- */

function PrintReportButton({
  title,
  rows,
  notes = [],
}: {
  title: string;
  rows: [string, string][];
  notes?: string[];
}) {
  const handlePrint = () => {
    const tableRows = rows
      .map(([k, v], index) => {
        const cls = index === rows.length - 1 ? ' class="total"' : '';
        return `<tr${cls}><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`;
      })
      .join('');
    const noteHtml = notes.length
      ? `<ul>${notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>`
      : '';
    openPrintableDocument(title, `<table>${tableRows}</table>${noteHtml}`);
  };

  return (
    <OutlineButton size="sm" onClick={handlePrint} leftIcon={<PrinterIcon />}>
      Print / Save PDF
    </OutlineButton>
  );
}

function PrinterIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9V2h12v7" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  );
}

interface CalcParamProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  hint?: string;
  decimals?: number;
}

/** Slider + validated numeric input. Invalid entries show an inline error and keep the last valid value. */
function CalcParam({ id, label, value, onChange, min, max, step, prefix, suffix, hint }: CalcParamProps) {
  const [text, setText] = useState<string>(String(value));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setText(String(value));
    setError(null);
  }, [value]);

  const handleText = (raw: string) => {
    setText(raw);
    const cleaned = raw.replace(/,/g, '').trim();
    if (cleaned === '' || !/^-?\d*\.?\d*$/.test(cleaned)) {
      setError(`Enter a number between ${min.toLocaleString('en-IN')} and ${max.toLocaleString('en-IN')}.`);
      return;
    }
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
      setError(`Enter a value between ${min.toLocaleString('en-IN')} and ${max.toLocaleString('en-IN')}.`);
      return;
    }
    setError(null);
    onChange(parsed);
  };

  const resetText = () => {
    setText(String(value));
    setError(null);
  };

  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className="px-4 py-4 sm:px-5 sm:py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor={`${id}-num`} className="text-sm font-bold text-heading">
          {label}
        </label>
        <div
          className={`flex items-center overflow-hidden rounded-xl border bg-surface transition-colors focus-within:ring-2 focus-within:ring-primary/30 ${error ? 'border-danger' : 'border-border focus-within:border-primary'
            }`}
        >
          {prefix && <span className="pl-2.5 text-xs font-bold text-muted">{prefix}</span>}
          <input
            id={`${id}-num`}
            type="text"
            inputMode="decimal"
            value={text}
            onChange={(e) => handleText(e.target.value)}
            onBlur={resetText}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className="qc-inline-num qc-slashed-zero h-9 w-28 border-0 bg-transparent px-2 text-right text-sm font-bold tabular-nums text-heading outline-none focus:ring-0"
          />
          {suffix && <span className="pr-2.5 text-xs font-bold text-muted">{suffix}</span>}
        </div>
      </div>
      <input
        id={`${id}-range`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label} slider`}
        className="qc-slider mt-3 w-full"
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-semibold text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[11px] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function CalcLayout({ inputs, results }: { inputs: ReactNode; results: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-7">
      <div className="divide-y divide-border/75 rounded-2xl border border-border bg-background/45 lg:col-span-5 dark:bg-[#041910]/45 [&>*:not(:has(input[type='range']))]:p-4 [&>*:not(:has(input[type='range']))]:sm:p-5">
        {inputs}
      </div>
      <div className="space-y-4 lg:col-span-7">{results}</div>
    </div>
  );
}

function ResultCard({
  label,
  value,
  sublabel,
  stats,
  children,
  print,
  formula,
  assumptions,
}: {
  label: string;
  value: string;
  sublabel?: string;
  stats?: { label: string; value: string; tone?: 'default' | 'success' | 'warning' }[];
  children?: ReactNode;
  print?: ReactNode;
  formula: string;
  assumptions: string[];
}) {
  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-[22px] border border-border bg-background/50 dark:bg-[#041910]/65">
        {/* Tier 1: Primary Outcome Hero Figure */}
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.15em] text-brand-deep dark:text-primary">
              <TextDecode key={label} text={label} triggerOnView={false} />
            </p>
            <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
              <TextDecode text="Indicative" triggerOnView={false} />
            </span>
          </div>

          <p className="type-kpi mt-2.5 text-heading">
            {value}
          </p>
          {sublabel && <p className="mt-2.5 text-sm leading-relaxed text-body">{sublabel}</p>}
        </div>

        {/* Tier 2: Quiet Flat Hairline Metric Strip (Zero Nested Sub-Cards) */}
        {stats && stats.length > 0 && (
          <dl className="grid grid-cols-1 border-t border-border bg-surface/75 sm:grid-cols-2 sm:divide-x dark:bg-[#072b1c]/80">
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`px-5 py-3.5 ${idx >= 2 ? 'border-t border-border' : idx === 1 ? 'border-t border-border sm:border-t-0' : ''}`}
              >
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                  {stat.label}
                </dt>
                <dd
                  className={`qc-slashed-zero mt-1 font-display text-base font-extrabold tabular-nums sm:text-lg ${stat.tone === 'success'
                    ? 'text-success-text'
                    : stat.tone === 'warning'
                      ? 'text-warning-text'
                      : 'text-heading'
                    }`}
                >
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Tier 3: Visualization & Quiet Utility Action Bar */}
        {children && (
          <div className="border-t border-border bg-surface p-4 sm:p-5">
            {children}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/60 px-5 py-3">
          {print}
          <p className="text-[11px] leading-relaxed text-muted">Estimates only — verify before acting.</p>
        </div>
      </div>

      <details className="group rounded-2xl border border-border bg-background/45 px-4 py-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-bold text-heading">
          <Info className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          Assumptions and formula
          <ArrowRight className="ml-auto h-3.5 w-3.5 transition-transform group-open:rotate-90" aria-hidden="true" />
        </summary>
        <div className="mt-3 space-y-2 border-t border-border pt-3 text-xs leading-relaxed text-body">
          <p className="font-bold text-heading">Formula</p>
          <p className="rounded-lg bg-surface px-3 py-2 font-mono text-[11px] text-heading">{formula}</p>
          <p className="font-bold text-heading">Assumptions</p>
          <ul className="list-disc space-y-1 pl-4">
            {assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
}

function ChipButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex min-h-10 cursor-pointer items-center rounded-full border px-3.5 text-xs font-bold transition-colors ${active
        ? 'border-[#072b1c] bg-[#072b1c] text-white dark:border-primary dark:bg-primary dark:text-white'
        : 'border-border bg-surface text-body hover:border-primary hover:bg-primary-soft/60 hover:text-heading dark:hover:bg-[#0c3825]'
        }`}
    >
      {children}
    </button>
  );
}

function DisclaimerNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-2xl border border-border bg-background px-4 py-3 text-xs leading-relaxed text-muted">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/*  1–2. Motor premium estimators                                             */
/* -------------------------------------------------------------------------- */

const NCB_OPTIONS = [
  { value: '0', label: '0% — no bonus yet' },
  { value: '20', label: '20% — 1 claim-free year' },
  { value: '25', label: '25% — 2 claim-free years' },
  { value: '35', label: '35% — 3 claim-free years' },
  { value: '45', label: '45% — 4 claim-free years' },
  { value: '50', label: '50% — 5 or more claim-free years' },
];

function MotorPremiumEstimator({ kind }: { kind: 'car' | 'bike' }) {
  const isCar = kind === 'car';
  const [vehicleAge, setVehicleAge] = useState(isCar ? 3 : 2);
  const [ncbPct, setNcbPct] = useState(20);
  const [addonIds, setAddonIds] = useState<string[]>([]);

  const plans = useMemo(
    () =>
      calculateQuotes({
        tab: kind,
        identifier: '',
        mobile: '',
        vehicleAgeYears: vehicleAge,
        ncbPct,
        selectedAddons: addonIds,
      }),
    [kind, vehicleAge, ncbPct, addonIds],
  );
  const standard = plans.find((p) => p.id === 'standard') ?? plans[1];
  const base = plans.find((p) => p.id === 'base') ?? plans[0];
  const plus = plans.find((p) => p.id === 'plus') ?? plans[2];
  const addonLabels = MOTOR_ADDONS.filter((a) => addonIds.includes(a.id)).map((a) => a.label);

  const toggleAddon = (id: string) =>
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam
            id={`${kind}-age`}
            label="Vehicle age"
            value={vehicleAge}
            onChange={setVehicleAge}
            min={0}
            max={15}
            step={1}
            suffix="yrs"
            hint="Age affects depreciation, IDV and own-damage base rate."
          />
          <SelectInput
            label="No Claim Bonus (NCB)"
            value={String(ncbPct)}
            onChange={(e) => setNcbPct(Number(e.target.value))}
            options={NCB_OPTIONS}
            hint="NCB applies to the own-damage portion of a comprehensive plan."
          />
          <div>
            <p className="text-sm font-bold text-heading">Optional add-ons</p>
            <p className="mt-0.5 text-xs text-muted">Applied to comprehensive plans only; each add-on has conditions in the policy wording.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {MOTOR_ADDONS.map((addon) => (
                <ChipButton key={addon.id} active={addonIds.includes(addon.id)} onClick={() => toggleAddon(addon.id)}>
                  {addon.label}
                </ChipButton>
              ))}
            </div>
          </div>
        </>
      }
      results={
        <>
          <ResultCard
            label="Indicative comprehensive premium (incl. GST)"
            value={`${formatInr(standard.totalPremium)}/yr`}
            sublabel={`${standard.sumInsuredLabel} · ${ncbPct}% NCB · ${addonIds.length} add-on${addonIds.length === 1 ? '' : 's'} selected`}
            stats={[
              { label: 'Third-party only', value: `${formatInr(base.basePremium + base.gstAmount)}/yr` },
              { label: 'Comprehensive Plus', value: `${formatInr(plus.totalPremium)}/yr` },
              { label: 'NCB discount', value: `− ${formatInr(standard.ncbDiscount)}` },
              { label: 'Add-ons subtotal', value: formatInr(standard.addonTotal) },
            ]}
            print={
              <PrintReportButton
                title={`${isCar ? 'Car' : 'Bike'} Premium Estimate`}
                rows={[
                  ['Vehicle type', isCar ? 'Private car (indicative)' : 'Two-wheeler (indicative)'],
                  ['Vehicle age', `${vehicleAge} years`],
                  ['No Claim Bonus', `${ncbPct}%`],
                  ['Add-ons', addonLabels.length ? addonLabels.join(', ') : 'None'],
                  ['Sum insured label', standard.sumInsuredLabel],
                  ['Base premium (standard)', formatInr(standard.basePremium)],
                  ['NCB discount', `− ${formatInr(standard.ncbDiscount)}`],
                  ['Add-ons', formatInr(standard.addonTotal)],
                  ['GST (assumed 18%)', formatInr(standard.gstAmount)],
                  ['Total indicative premium (standard)', `${formatInr(standard.totalPremium)} per year`],
                  ['Third-party only (total)', `${formatInr(base.basePremium + base.gstAmount)} per year`],
                  ['Comprehensive Plus (total)', `${formatInr(plus.totalPremium)} per year`],
                ]}
                notes={[QUOTE_DISCLAIMER, 'IDV, deductibles and add-on eligibility are confirmed by the insurer at proposal.']}
              />
            }
            formula="Total = (Own-damage base + third-party base − NCB discount + add-ons) × 1.18 (assumed GST)"
            assumptions={[
              'The local indicative engine uses sample own-damage and third-party base rates, not live insurer rates.',
              'IDV is estimated from vehicle age; actual IDV depends on make, model, variant and registration.',
              'GST is assumed at 18% for illustration; final taxes follow the applicable insurer schedule.',
              'Add-ons require comprehensive cover and are subject to insurer eligibility and conditions.',
              QUOTE_DISCLAIMER,
            ]}
          />
          <SimpleBarChart
            data={plans.map((p) => ({ label: p.name, value: p.totalPremium }))}
            seriesLabel="Indicative annual premium"
            height="h-56"
          />
          <div className="grid gap-2 sm:grid-cols-3">
            {plans.map((plan) => (
              <div key={plan.id} className="rounded-2xl border border-border bg-surface p-3.5">
                <p className="font-display text-xs font-extrabold text-heading">{plan.name}</p>
                <p className="mt-0.5 text-[11px] text-muted">{plan.sumInsuredLabel}</p>
                <p className="mt-1.5 font-display text-base font-extrabold text-heading">{formatInr(plan.totalPremium)}</p>
              </div>
            ))}
          </div>
          <DisclaimerNote>{QUOTE_DISCLAIMER}</DisclaimerNote>
        </>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Health cover estimator                                                 */
/* -------------------------------------------------------------------------- */

function HealthCoverEstimator() {
  const [members, setMembers] = useState(2);
  const [oldestAge, setOldestAge] = useState(32);
  const [tier, setTier] = useState<'metro' | 'non-metro'>('metro');
  const [existingCoverLakhs, setExistingCoverLakhs] = useState(0);
  const [desiredCoverLakhs, setDesiredCoverLakhs] = useState(10);

  const quotes = useMemo(
    () =>
      calculateQuotes({
        tab: 'health',
        identifier: '',
        mobile: '',
        members: Array.from({ length: members }, (_, i) => `member-${i + 1}`),
      }),
    [members],
  );

  const ageFactor = 1 + Math.max(0, oldestAge - 30) * 0.018;
  const cityFactor = tier === 'metro' ? 1.12 : 1;
  const adjusted = quotes.map((q) => ({
    ...q,
    totalPremium: Math.round((q.totalPremium * ageFactor * cityFactor) / 10) * 10,
  }));

  const selectedIndex = desiredCoverLakhs <= 5 ? 0 : desiredCoverLakhs <= 15 ? 1 : 2;
  const selectedPlan = adjusted[selectedIndex];
  const benchmarkLakhs = members >= 4 ? 25 : members >= 2 ? 15 : 10;
  const totalCoverLakhs = existingCoverLakhs + desiredCoverLakhs;
  const adequate = totalCoverLakhs >= benchmarkLakhs;

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam
            id="hc-members"
            label="Family members to cover"
            value={members}
            onChange={(v) => setMembers(Math.round(v))}
            min={1}
            max={6}
            step={1}
            suffix="people"
            hint="Includes yourself, spouse, children and dependent parents."
          />
          <CalcParam
            id="hc-age"
            label="Age of oldest member"
            value={oldestAge}
            onChange={(v) => setOldestAge(Math.round(v))}
            min={18}
            max={75}
            step={1}
            suffix="yrs"
            hint="Health premiums rise with age. Senior-citizen plans may have different terms."
          />
          <SelectInput
            label="City category"
            value={tier}
            onChange={(e) => setTier(e.target.value as 'metro' | 'non-metro')}
            options={[
              { value: 'metro', label: 'Metro city' },
              { value: 'non-metro', label: 'Non-metro city' },
            ]}
            hint="Indicative metro loading is 12% in this estimator."
          />
          <SelectInput
            label="Desired sum insured"
            value={String(desiredCoverLakhs)}
            onChange={(e) => setDesiredCoverLakhs(Number(e.target.value))}
            options={[
              { value: '5', label: '₹5 lakh' },
              { value: '10', label: '₹10 lakh' },
              { value: '15', label: '₹15 lakh' },
              { value: '25', label: '₹25 lakh' },
              { value: '50', label: '₹50 lakh' },
            ]}
          />
          <CalcParam
            id="hc-existing"
            label="Existing health cover"
            value={existingCoverLakhs}
            onChange={(v) => setExistingCoverLakhs(Math.round(v))}
            min={0}
            max={50}
            step={1}
            prefix="₹"
            suffix="L"
            hint="Cover from an existing policy or employer plan that you plan to keep."
          />
        </>
      }
      results={
        <>
          <ResultCard
            label="Indicative monthly premium (incl. GST)"
            value={`${formatInr(selectedPlan.totalPremium)}/mo`}
            sublabel={`${selectedPlan.name} · ${desiredCoverLakhs} lakh cover for ${members} member${members === 1 ? '' : 's'} · ${tier === 'metro' ? 'metro' : 'non-metro'}`}
            stats={[
              { label: 'Suggested planning benchmark', value: `₹${benchmarkLakhs} lakh` },
              {
                label: 'Cover after this plan',
                value: `₹${totalCoverLakhs} lakh`,
                tone: adequate ? 'success' : 'warning',
              },
              { label: 'Core plans compared', value: `${adjusted.length} structures` },
              { label: 'Annual equivalent', value: formatInr(selectedPlan.totalPremium * 12) },
            ]}
            print={
              <PrintReportButton
                title="Health Cover Estimate"
                rows={[
                  ['Members covered', String(members)],
                  ['Oldest member age', `${oldestAge} years`],
                  ['City category', tier === 'metro' ? 'Metro' : 'Non-metro'],
                  ['Existing health cover', `₹${existingCoverLakhs} lakh`],
                  ['Desired sum insured', `₹${desiredCoverLakhs} lakh`],
                  ['Selected structure', `${selectedPlan.name} (${selectedPlan.sumInsuredLabel})`],
                  ['Indicative monthly premium', `${formatInr(selectedPlan.totalPremium)} per month`],
                  ['Annual equivalent', `${formatInr(selectedPlan.totalPremium * 12)} per year`],
                  ['Suggested planning benchmark', `₹${benchmarkLakhs} lakh`],
                ]}
                notes={[QUOTE_DISCLAIMER, 'Health underwriting depends on medical disclosures, waiting periods and claim history.']}
              />
            }
            formula="Indicative monthly premium = bracket base from the local engine × age factor (1 + 1.8% per year above 30) × city factor (1.12 metro / 1.00 non-metro), with 18% GST assumed"
            assumptions={[
              'Family-floater style pricing illustration for the selected member count; individual plans may price differently.',
              'Age loading (1.8% per year above 30) and metro loading (12%) are simplified illustration factors, not actuarial rates.',
              'Suggested benchmark: ₹10 lakh for a single member, ₹15 lakh for a family, ₹25 lakh for 4+ members. It is a planning prompt, not advice.',
              'Pre-existing diseases, waiting periods, room-rent limits and co-payment are not modelled here.',
              QUOTE_DISCLAIMER,
            ]}
          />
          <div
            className={`rounded-2xl border px-4 py-3 text-sm leading-relaxed ${adequate
              ? 'border-success/30 bg-success/5 text-body'
              : 'border-warning/40 bg-warning/5 text-body'
              }`}
          >
            <span className="font-bold text-heading">{adequate ? 'Cover benchmark met. ' : 'Cover may be insufficient. '}</span>
            {adequate
              ? `Existing cover plus this plan totals ₹${totalCoverLakhs} lakh against a ₹${benchmarkLakhs} lakh planning benchmark.`
              : `Existing cover plus this plan totals ₹${totalCoverLakhs} lakh against a ₹${benchmarkLakhs} lakh planning benchmark. Consider a higher sum insured or a super top-up.`}
          </div>
          <SimpleBarChart
            data={adjusted.map((p) => ({ label: p.sumInsuredLabel.replace(' sum insured', ''), value: p.totalPremium }))}
            seriesLabel="Indicative monthly premium"
            valueFormatter={(v) => `${formatInr(v)}/mo`}
            height="h-56"
          />
          <DisclaimerNote>
            Health premiums depend on medical underwriting. Waiting periods and pre-existing disease terms apply as per the
            policy wording.
          </DisclaimerNote>
        </>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  4. Term insurance calculator                                              */
/* -------------------------------------------------------------------------- */

function TermInsuranceCalculator() {
  const [age, setAge] = useState(30);
  const [annualIncome, setAnnualIncome] = useState(1200000);
  const [liabilities, setLiabilities] = useState(0);
  const [savings, setSavings] = useState(500000);
  const [existingCover, setExistingCover] = useState(1000000);
  const [tobacco, setTobacco] = useState(false);

  const need = useMemo(
    () => calcLifeCoverNeed(annualIncome, liabilities, existingCover, savings),
    [annualIncome, liabilities, existingCover, savings],
  );

  const quotes = useMemo(
    () =>
      calculateQuotes({
        tab: 'life',
        identifier: '',
        mobile: '',
        lifeAge: age,
        lifeCoverLakhs: need.recommendedLakhs,
        lifeTobacco: tobacco,
      }),
    [age, need.recommendedLakhs, tobacco],
  );
  const standard = quotes.find((q) => q.id === 'standard') ?? quotes[1];

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam
            id="term-age"
            label="Current age"
            value={age}
            onChange={(v) => setAge(Math.round(v))}
            min={18}
            max={65}
            step={1}
            suffix="yrs"
          />
          <CalcParam
            id="term-income"
            label="Annual income"
            value={annualIncome}
            onChange={setAnnualIncome}
            min={300000}
            max={100000000}
            step={100000}
            prefix="₹"
            hint="Cover of 10× annual income is used as the starting benchmark."
          />
          <CalcParam
            id="term-liabilities"
            label="Outstanding loans"
            value={liabilities}
            onChange={setLiabilities}
            min={0}
            max={50000000}
            step={100000}
            prefix="₹"
            hint="Home loan, education loan, business loan or other liabilities."
          />
          <CalcParam
            id="term-savings"
            label="Existing savings & investments"
            value={savings}
            onChange={setSavings}
            min={0}
            max={50000000}
            step={100000}
            prefix="₹"
            hint="Assets your family could use, reducing the cover needed."
          />
          <CalcParam
            id="term-existing"
            label="Existing life cover"
            value={existingCover}
            onChange={setExistingCover}
            min={0}
            max={100000000}
            step={500000}
            prefix="₹"
            hint="Term plans, employer group cover or other life insurance already in force."
          />
          <div>
            <Checkbox
              label="I use tobacco or nicotine products"
              checked={tobacco}
              onChange={(e) => setTobacco(e.target.checked)}
              hint="Tobacco use usually increases term premiums and may affect eligibility."
            />
          </div>
        </>
      }
      results={
        <>
          <ResultCard
            label="Indicative term premium (incl. GST)"
            value={`${formatInr(standard.totalPremium)}/mo`}
            sublabel={`${standard.name} · ₹${need.recommendedLakhs} lakh cover · age ${age}${tobacco ? ' · tobacco user' : ''}`}
            stats={[
              { label: 'Suggested life cover', value: `₹${need.recommendedLakhs} lakh` },
              { label: 'Additional cover needed', value: formatCompactInr(need.additionalCover) },
              { label: 'Income replacement (10×)', value: formatCompactInr(need.incomeCover) },
              { label: 'Total family need', value: formatCompactInr(need.totalNeed) },
            ]}
            print={
              <PrintReportButton
                title="Term Insurance Estimate"
                rows={[
                  ['Current age', `${age} years`],
                  ['Annual income', formatInr(annualIncome)],
                  ['Outstanding loans', formatInr(liabilities)],
                  ['Existing savings', formatInr(savings)],
                  ['Existing life cover', formatInr(existingCover)],
                  ['Tobacco use', tobacco ? 'Yes' : 'No'],
                  ['Suggested life cover', `₹${need.recommendedLakhs} lakh`],
                  ['Additional cover needed', formatInr(need.additionalCover)],
                  ['Indicative monthly premium (Term Protect)', `${formatInr(standard.totalPremium)} per month`],
                  ['Indicative annual premium', `${formatInr(standard.totalPremium * 12)} per year`],
                ]}
                notes={[QUOTE_DISCLAIMER, 'Term premiums depend on medical underwriting, occupation and lifestyle disclosures.']}
              />
            }
            formula="Suggested cover = 10 × annual income + outstanding loans − savings; additional cover = max(0, suggested cover − existing cover)"
            assumptions={[
              'The 10× annual income benchmark is a common starting rule of thumb, rounded up to the nearest ₹5 lakh (minimum ₹25 lakh, capped at ₹5 crore in this tool).',
              'Illustrative term premium uses the local quote engine with an age factor and a 1.35× tobacco loading; it is not an insurer quote.',
              'GST is assumed at 18%; actual tax treatment and rider costs vary by product.',
              'Medical underwriting, occupation and health history determine actual acceptance and premium.',
              QUOTE_DISCLAIMER,
            ]}
          />
          <SimpleBarChart
            data={quotes.map((q) => ({ label: q.name, value: q.totalPremium }))}
            seriesLabel="Indicative monthly premium"
            valueFormatter={(v) => `${formatInr(v)}/mo`}
            height="h-56"
          />
          <div className="grid gap-2 sm:grid-cols-3">
            {quotes.map((q) => (
              <div key={q.id} className="rounded-2xl border border-border bg-surface p-3.5">
                <p className="font-display text-xs font-extrabold text-heading">{q.name}</p>
                <p className="mt-0.5 text-[11px] text-muted">{q.sumInsuredLabel}</p>
                <p className="mt-1.5 font-display text-base font-extrabold text-heading">
                  {formatInr(q.totalPremium)}<span className="text-xs font-semibold text-muted">/mo</span>
                </p>
              </div>
            ))}
          </div>
          <DisclaimerNote>{QUOTE_DISCLAIMER}</DisclaimerNote>
        </>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  5. Loan EMI                                                               */
/* -------------------------------------------------------------------------- */

function EmiCalculator() {
  const [principal, setPrincipal] = useState(1000000);
  const [rate, setRate] = useState(9.2);
  const [years, setYears] = useState(5);
  const result = useMemo(() => calcEmi(principal, rate, years), [principal, rate, years]);

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam id="emi-p" label="Loan amount" value={principal} onChange={setPrincipal} min={100000} max={20000000} step={50000} prefix="₹" />
          <CalcParam id="emi-r" label="Interest rate (p.a.)" value={rate} onChange={setRate} min={6} max={20} step={0.1} suffix="%" />
          <CalcParam id="emi-y" label="Loan tenure" value={years} onChange={setYears} min={1} max={30} step={1} suffix="yrs" />
        </>
      }
      results={
        <ResultCard
          label="Monthly EMI"
          value={formatInr(result.emi)}
          sublabel={`${formatInr(principal)} at ${rate}% p.a. for ${years} year${years === 1 ? '' : 's'} (${years * 12} instalments)`}
          stats={[
            { label: 'Total interest payable', value: formatInr(result.totalInterest) },
            { label: 'Total repayment', value: formatInr(result.totalPayable) },
            { label: 'Principal', value: formatInr(principal) },
            { label: 'Interest as % of principal', value: principal > 0 ? `${((result.totalInterest / principal) * 100).toFixed(1)}%` : '—' },
          ]}
          print={
            <PrintReportButton
              title="Loan EMI Estimate"
              rows={[
                ['Loan amount', formatInr(principal)],
                ['Interest rate (p.a.)', `${rate}%`],
                ['Tenure', `${years} years (${years * 12} months)`],
                ['Monthly EMI', formatInr(result.emi)],
                ['Total interest', formatInr(result.totalInterest)],
                ['Total repayment', formatInr(result.totalPayable)],
              ]}
              notes={['Estimate assumes a fixed rate and on-time payments. Processing fees and insurance are excluded.']}
            />
          }
          formula="EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), where r = annual rate / 12 / 100 and n = months"
          assumptions={[
            'Interest rate stays fixed for the full tenure.',
            'Payments are made on time every month; no prepayments or rate resets are modelled.',
            'Processing fees, insurance and other charges are not included.',
          ]}
        >
          <DonutBreakdownChart
            primaryLabel="Principal"
            primaryValue={principal}
            secondaryLabel="Total interest"
            secondaryValue={result.totalInterest}
            centerTop="Monthly EMI"
            centerMain={formatInr(result.emi)}
          />
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  6. Income tax                                                             */
/* -------------------------------------------------------------------------- */

function IncomeTaxCalculator() {
  const [grossIncome, setGrossIncome] = useState(1500000);
  const result = useMemo(() => calcIncomeTax(grossIncome), [grossIncome]);
  const slabData = result.slabBreakdown
    .filter((s) => s.taxableInSlab > 0)
    .map((s) => ({ label: s.label.replace('Up to ', '≤ ').replace('Above ', '> '), value: s.tax }));

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam
            id="tax-gross"
            label="Gross annual income"
            value={grossIncome}
            onChange={setGrossIncome}
            min={300000}
            max={100000000}
            step={50000}
            prefix="₹"
            hint="Salary or other income before tax, for an individual below 60 years."
          />
          <DisclaimerNote>
            This tool estimates tax under the <strong>new regime</strong> only (FY 2025-26 / AY 2026-27) with standard
            deduction, rebate, marginal relief and cess. It is not tax advice — confirm with a tax adviser or the Income Tax
            Department.
          </DisclaimerNote>
        </>
      }
      results={
        <ResultCard
          label="Estimated tax for the year"
          value={formatInr(result.totalTax)}
          sublabel={`New regime · gross income ${formatInr(grossIncome)} · effective rate ${result.effectiveRatePct}%`}
          stats={[
            { label: 'Standard deduction', value: formatInr(result.standardDeduction) },
            { label: 'Taxable income', value: formatInr(result.taxable) },
            { label: 'Tax before rebate', value: formatInr(result.taxBeforeRebate) },
            { label: 'Rebate u/s 87A', value: `− ${formatInr(result.rebate)}` },
            { label: 'Health & education cess (4%)', value: formatInr(result.cess) },
            { label: 'Estimated in-hand after tax', value: formatInr(Math.max(0, grossIncome - result.totalTax)) },
          ]}
          print={
            <PrintReportButton
              title="Income Tax Estimate (New Regime)"
              rows={[
                ['Gross annual income', formatInr(grossIncome)],
                ['Standard deduction', formatInr(result.standardDeduction)],
                ['Taxable income', formatInr(result.taxable)],
                ['Tax before rebate', formatInr(result.taxBeforeRebate)],
                ['Rebate u/s 87A', formatInr(result.rebate)],
                ['Health & education cess', formatInr(result.cess)],
                ['Total estimated tax', formatInr(result.totalTax)],
                ['Effective tax rate', `${result.effectiveRatePct}%`],
              ]}
              notes={['Estimate for an individual below 60 under the new tax regime (FY 2025-26), ignoring surcharge and other incomes. Not tax advice.']}
            />
          }
          formula="Tax = slab tax on (gross − standard deduction) − section 87A rebate (with marginal relief above ₹12 lakh) + 4% cess"
          assumptions={[
            'New tax regime slabs for FY 2025-26 (AY 2026-27): nil up to ₹4L, 5% ₹4–8L, 10% ₹8–12L, 15% ₹12–16L, 20% ₹16–20L, 25% ₹20–24L, 30% above ₹24L.',
            'Standard deduction of ₹75,000 (salaried / pension income) is applied up to the gross income.',
            'Section 87A rebate up to ₹60,000 for taxable income up to ₹12,00,000, with marginal relief for income just above ₹12 lakh.',
            'Surcharge on very high incomes, other income heads and deductions under the old regime are not modelled.',
            'Verify against the Finance Act and consult a tax adviser before filing.',
          ]}
        >
          {slabData.length > 0 ? (
            <SimpleBarChart data={slabData} seriesLabel="Tax by slab" height="h-56" />
          ) : (
            <p className="py-6 text-center text-sm text-body">No tax is payable at this income level under the new regime.</p>
          )}
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  7. Section 80D                                                            */
/* -------------------------------------------------------------------------- */

function Ded80DCalculator() {
  const [selfPremium, setSelfPremium] = useState(18000);
  const [parentPremium, setParentPremium] = useState(32000);
  const [seniorParents, setSeniorParents] = useState(true);
  const [slabPct, setSlabPct] = useState(30);
  const result = useMemo(() => calc80D(selfPremium, parentPremium, seniorParents, slabPct), [selfPremium, parentPremium, seniorParents, slabPct]);

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam
            id="d80-self"
            label="Health premium — self & family"
            value={selfPremium}
            onChange={setSelfPremium}
            min={0}
            max={100000}
            step={1000}
            prefix="₹"
            hint="Deduction capped at ₹25,000 (₹50,000 if the insured is a senior citizen — not modelled for self here)."
          />
          <CalcParam
            id="d80-parent"
            label="Health premium — parents"
            value={parentPremium}
            onChange={setParentPremium}
            min={0}
            max={200000}
            step={1000}
            prefix="₹"
            hint={seniorParents ? 'Parents aged 60+: cap ₹50,000.' : 'Parents below 60: cap ₹25,000.'}
          />
          <div>
            <Checkbox
              label="Parents are senior citizens (aged 60 or above)"
              checked={seniorParents}
              onChange={(e) => setSeniorParents(e.target.checked)}
            />
          </div>
          <SelectInput
            label="Your marginal tax slab"
            value={String(slabPct)}
            onChange={(e) => setSlabPct(Number(e.target.value))}
            options={[
              { value: '5', label: '5%' },
              { value: '10', label: '10%' },
              { value: '15', label: '15%' },
              { value: '20', label: '20%' },
              { value: '30', label: '30%' },
            ]}
            hint="Used only to estimate the base tax saving."
          />
        </>
      }
      results={
        <ResultCard
          label="Eligible deduction under section 80D"
          value={formatInr(result.eligible)}
          sublabel={`Self & family ${formatInr(result.selfEligible)} + parents ${formatInr(result.parentsEligible)} · estimated tax saved ${formatInr(result.taxSaved)} at ${slabPct}%`}
          stats={[
            { label: 'Self & family premium paid', value: formatInr(selfPremium) },
            { label: 'Self & family eligible', value: formatInr(result.selfEligible) },
            { label: 'Parents premium paid', value: formatInr(parentPremium) },
            { label: 'Parents eligible', value: formatInr(result.parentsEligible) },
            { label: 'Estimated base tax saving', value: formatInr(result.taxSaved), tone: 'success' },
            { label: 'Deduction disallowed (over cap)', value: formatInr(Math.max(0, selfPremium + parentPremium - result.eligible)) },
          ]}
          print={
            <PrintReportButton
              title="Section 80D Deduction Estimate"
              rows={[
                ['Self & family premium', formatInr(selfPremium)],
                ['Self & family eligible', formatInr(result.selfEligible)],
                ['Parents premium', formatInr(parentPremium)],
                ['Parents senior citizens', seniorParents ? 'Yes' : 'No'],
                ['Parents eligible', formatInr(result.parentsEligible)],
                ['Total eligible deduction', formatInr(result.eligible)],
                ['Marginal tax slab assumed', `${slabPct}%`],
                ['Estimated tax saving (before cess)', formatInr(result.taxSaved)],
              ]}
              notes={['Available only if you file tax under the old regime. Does not include cess or surcharge. Confirm with your tax adviser.']}
            />
          }
          formula="Eligible 80D = min(self premium, ₹25,000) + min(parents premium, ₹25,000 or ₹50,000 if senior) · Tax saved = eligible × marginal slab rate"
          assumptions={[
            'Deduction is available only under the old tax regime; the new regime does not allow section 80D.',
            'Caps used: ₹25,000 for self/family (₹50,000 if the policyholder is a senior citizen is not modelled here) and ₹25,000 or ₹50,000 for parents depending on age.',
            'Preventive health check-up (up to ₹5,000) falls within the same overall cap and is therefore not added separately.',
            'Tax saving is computed at the selected marginal slab rate before cess and surcharge.',
          ]}
        >
          <DonutBreakdownChart
            primaryLabel="Self & family"
            primaryValue={result.selfEligible}
            secondaryLabel="Parents"
            secondaryValue={result.parentsEligible}
            centerTop="Eligible 80D"
            centerMain={formatInr(result.eligible)}
            secondaryColor="#397ec4"
          />
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  8. HRA exemption                                                          */
/* -------------------------------------------------------------------------- */

function HraCalculator() {
  const [annualBasic, setAnnualBasic] = useState(600000);
  const [annualHra, setAnnualHra] = useState(240000);
  const [annualRent, setAnnualRent] = useState(300000);
  const [metro, setMetro] = useState(true);
  const result = useMemo(() => calcHra(annualBasic, annualHra, annualRent, metro), [annualBasic, annualHra, annualRent, metro]);

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam id="hra-basic" label="Annual basic + DA" value={annualBasic} onChange={setAnnualBasic} min={100000} max={20000000} step={25000} prefix="₹" />
          <CalcParam id="hra-rec" label="Annual HRA received" value={annualHra} onChange={setAnnualHra} min={0} max={10000000} step={10000} prefix="₹" />
          <CalcParam id="hra-rent" label="Annual rent paid" value={annualRent} onChange={setAnnualRent} min={0} max={10000000} step={12000} prefix="₹" />
          <div>
            <Checkbox
              label="I live in a metro city (Delhi, Mumbai, Kolkata, Chennai)"
              checked={metro}
              onChange={(e) => setMetro(e.target.checked)}
              hint="Metro limit is 50% of basic + DA; non-metro is 40%."
            />
          </div>
        </>
      }
      results={
        <ResultCard
          label="Estimated exempt HRA"
          value={formatInr(result.exempt)}
          sublabel={`Taxable HRA ${formatInr(result.taxable)} of ${formatInr(annualHra)} received`}
          stats={[
            { label: 'Rule 1 — HRA received', value: formatInr(result.rule1) },
            { label: `Rule 2 — ${metro ? '50%' : '40%'} of basic + DA`, value: formatInr(result.rule2) },
            { label: 'Rule 3 — rent paid − 10% of basic', value: formatInr(result.rule3) },
            { label: 'Least of the three (exempt)', value: formatInr(result.exempt), tone: 'success' },
          ]}
          print={
            <PrintReportButton
              title="HRA Exemption Estimate"
              rows={[
                ['Annual basic + DA', formatInr(annualBasic)],
                ['Annual HRA received', formatInr(annualHra)],
                ['Annual rent paid', formatInr(annualRent)],
                ['City type', metro ? 'Metro' : 'Non-metro'],
                ['Rule 1 — actual HRA', formatInr(result.rule1)],
                ['Rule 2 — percentage of basic + DA', formatInr(result.rule2)],
                ['Rule 3 — rent minus 10% of basic', formatInr(result.rule3)],
                ['Exempt HRA', formatInr(result.exempt)],
                ['Taxable HRA', formatInr(result.taxable)],
              ]}
              notes={['Available only under the old tax regime. Landlord PAN is generally required if annual rent exceeds ₹1,00,000.']}
            />
          }
          formula="Exempt HRA = least of (actual HRA received, 50% / 40% of basic + DA, rent paid − 10% of basic + DA)"
          assumptions={[
            'HRA exemption can be claimed only under the old tax regime.',
            'Metro means Delhi, Mumbai, Kolkata or Chennai; other cities use 40% of basic + DA.',
            'Basic + DA here is the amount that forms the salary basis for HRA; actual salary structure may differ.',
            'Landlord PAN is generally required when annual rent exceeds ₹1,00,000; rent to a relative requires additional proof.',
          ]}
        >
          <DonutBreakdownChart
            primaryLabel="Exempt HRA"
            primaryValue={result.exempt}
            secondaryLabel="Taxable HRA"
            secondaryValue={result.taxable}
            centerTop="HRA received"
            centerMain={formatInr(annualHra)}
            primaryColor="#159b72"
          />
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  9. EPF                                                                    */
/* -------------------------------------------------------------------------- */

function EpfCalculator() {
  const [monthlyBasic, setMonthlyBasic] = useState(50000);
  const [existingBalance, setExistingBalance] = useState(0);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState(8.25);
  const result = useMemo(() => calcEpf(monthlyBasic, existingBalance, years, rate), [monthlyBasic, existingBalance, years, rate]);
  const chartData = result.schedule.map((p) => ({ label: `Y${p.year}`, invested: p.invested, value: p.value }));

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam id="epf-basic" label="Monthly basic + DA" value={monthlyBasic} onChange={setMonthlyBasic} min={10000} max={500000} step={1000} prefix="₹" />
          <CalcParam id="epf-bal" label="Existing EPF balance" value={existingBalance} onChange={setExistingBalance} min={0} max={20000000} step={50000} prefix="₹" />
          <CalcParam id="epf-yrs" label="Years until retirement" value={years} onChange={(v) => setYears(Math.round(v))} min={1} max={40} step={1} suffix="yrs" />
          <CalcParam id="epf-rate" label="Assumed EPF interest rate" value={rate} onChange={setRate} min={6} max={10} step={0.05} suffix="%" hint="EPF rates are declared each year and are not fixed." />
        </>
      }
      results={
        <ResultCard
          label="Estimated EPF corpus"
          value={formatInr(result.maturity)}
          sublabel={`After ${years} year${years === 1 ? '' : 's'} at an assumed ${rate}% p.a. · total contributions ${formatInr(result.totalContributions)} · interest ${formatInr(result.interest)}`}
          stats={[
            { label: 'Employee share (12%)', value: `${formatInr(result.employeeMonthly)}/mo` },
            { label: 'Employer EPF share', value: `${formatInr(result.employerEpfMonthly)}/mo` },
            { label: 'Employer EPS share', value: `${formatInr(result.epsMonthly)}/mo` },
            { label: 'Monthly credit to EPF', value: `${formatInr(result.monthlyIntoEpf)}/mo` },
          ]}
          print={
            <PrintReportButton
              title="EPF Corpus Estimate"
              rows={[
                ['Monthly basic + DA', formatInr(monthlyBasic)],
                ['Existing EPF balance', formatInr(existingBalance)],
                ['Years to retirement', `${years}`],
                ['Assumed interest rate', `${rate}% p.a.`],
                ['Employee contribution', `${formatInr(result.employeeMonthly)} per month`],
                ['Employer EPF contribution', `${formatInr(result.employerEpfMonthly)} per month`],
                ['Employer EPS contribution', `${formatInr(result.epsMonthly)} per month`],
                ['Total contributions over period', formatInr(result.totalContributions)],
                ['Interest earned', formatInr(result.interest)],
                ['Estimated maturity corpus', formatInr(result.maturity)],
              ]}
              notes={['Assumes a constant salary and constant interest rate. Actual EPF interest is declared annually.']}
            />
          }
          formula="Monthly EPF credit = 12% employee + (12% employer − 8.33% EPS, EPS capped at ₹1,250) · Balance grows at the assumed annual rate compounded monthly"
          assumptions={[
            'Salary (basic + DA) stays constant for the entire period; no increments are modelled.',
            'Employee contributes 12% and the employer contributes 12%, of which 8.33% goes to EPS capped at ₹1,250 per month.',
            'The interest rate is held constant at the chosen value; actual EPF rates are notified each year.',
            'Withdrawals, transfers, pension eligibility and taxation at retirement are not modelled.',
          ]}
        >
          <GrowthProjectionChart
            data={chartData}
            investedLabel="Contributions + opening balance"
            valueLabel="Projected EPF corpus"
            height="h-56"
          />
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  10. PPF                                                                   */
/* -------------------------------------------------------------------------- */

function PpfCalculator() {
  const [yearly, setYearly] = useState(150000);
  const [rate, setRate] = useState(7.1);
  const [years, setYears] = useState(15);
  const result = useMemo(() => calcPpf(yearly, rate, years), [yearly, rate, years]);
  const chartData = result.schedule.map((p) => ({ label: `Y${p.year}`, invested: p.invested, value: p.value }));

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam
            id="ppf-yearly"
            label="Yearly deposit"
            value={yearly}
            onChange={setYearly}
            min={500}
            max={150000}
            step={500}
            prefix="₹"
            hint="Maximum ₹1,50,000 per financial year."
          />
          <CalcParam id="ppf-rate" label="Assumed interest rate" value={rate} onChange={setRate} min={6} max={10} step={0.1} suffix="%" hint="PPF rates are notified quarterly and are not fixed." />
          <CalcParam id="ppf-yrs" label="Investment period" value={years} onChange={(v) => setYears(Math.round(v))} min={1} max={30} step={1} suffix="yrs" hint="PPF matures after 15 years; extensions of 5 years are allowed." />
        </>
      }
      results={
        <ResultCard
          label="Estimated PPF maturity value"
          value={formatInr(result.maturity)}
          sublabel={`${years} year${years === 1 ? '' : 's'} at an assumed ${rate}% p.a. · total deposits ${formatInr(result.invested)} · interest ${formatInr(result.interest)}`}
          stats={[
            { label: 'Total deposited', value: formatInr(result.invested) },
            { label: 'Interest earned', value: formatInr(result.interest) },
            { label: 'Annual deposit', value: formatInr(yearly) },
            { label: 'Maturity multiple', value: result.invested > 0 ? `${(result.maturity / result.invested).toFixed(2)}×` : '—' },
          ]}
          print={
            <PrintReportButton
              title="PPF Maturity Estimate"
              rows={[
                ['Yearly deposit', formatInr(yearly)],
                ['Assumed interest rate', `${rate}% p.a.`],
                ['Investment period', `${years} years`],
                ['Total deposited', formatInr(result.invested)],
                ['Interest earned', formatInr(result.interest)],
                ['Estimated maturity value', formatInr(result.maturity)],
              ]}
              notes={['Assumes a constant interest rate and deposits made at the start of each year. PPF rates are notified quarterly.']}
            />
          }
          formula="Balance each year = (previous balance + yearly deposit) × (1 + annual rate) · deposited at the start of each financial year"
          assumptions={[
            'Deposits are made at the start of each financial year and do not exceed the ₹1,50,000 annual limit.',
            'The interest rate stays constant at the selected value; actual PPF rates are notified quarterly.',
            'No partial withdrawals are modelled; the account continues for the chosen period (15-year maturity with optional 5-year extensions).',
            'PPF interest and maturity proceeds are generally tax-exempt under current rules; verify current law.',
          ]}
        >
          <GrowthProjectionChart data={chartData} investedLabel="Total deposits" valueLabel="Projected PPF balance" height="h-56" />
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  11. Gratuity                                                              */
/* -------------------------------------------------------------------------- */

function GratuityCalculator() {
  const [lastSalary, setLastSalary] = useState(60000);
  const [serviceYears, setServiceYears] = useState(7);
  const result = useMemo(() => calcGratuity(lastSalary, serviceYears), [lastSalary, serviceYears]);

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam id="grat-salary" label="Last drawn monthly basic + DA" value={lastSalary} onChange={setLastSalary} min={10000} max={1000000} step={5000} prefix="₹" />
          <CalcParam
            id="grat-years"
            label="Years of continuous service"
            value={serviceYears}
            onChange={setServiceYears}
            min={0}
            max={40}
            step={1}
            suffix="yrs"
            hint="Gratuity generally requires at least 5 years of continuous service (exceptions apply, e.g. death or disablement)."
          />
        </>
      }
      results={
        <ResultCard
          label="Estimated gratuity payable"
          value={formatInr(result.payable)}
          sublabel={
            result.capped
              ? `Formula value ${formatInr(result.raw)} is capped at the statutory ceiling of ${formatInr(GRATUITY_STATUTORY_CAP)}.`
              : `Based on ${serviceYears} year${serviceYears === 1 ? '' : 's'} of service at ${formatInr(lastSalary)} per month.`
          }
          stats={[
            { label: 'Formula value (15/26 × salary × years)', value: formatInr(result.raw) },
            { label: 'Statutory ceiling', value: formatInr(GRATUITY_STATUTORY_CAP) },
            { label: 'Payable (after ceiling)', value: formatInr(result.payable), tone: 'success' },
            { label: 'Eligibility (5+ years)', value: serviceYears >= 5 ? 'Met' : 'Not met', tone: serviceYears >= 5 ? 'success' : 'warning' },
          ]}
          print={
            <PrintReportButton
              title="Gratuity Estimate"
              rows={[
                ['Last drawn monthly basic + DA', formatInr(lastSalary)],
                ['Years of service', `${serviceYears}`],
                ['Formula value', formatInr(result.raw)],
                ['Statutory ceiling', formatInr(GRATUITY_STATUTORY_CAP)],
                ['Estimated gratuity payable', formatInr(result.payable)],
              ]}
              notes={['Statutory ceiling of ₹20 lakh applies under the Payment of Gratuity Act, 1972. Verify with your employer.']}
            />
          }
          formula="Gratuity = (Last drawn monthly basic + DA × 15 × years of service) / 26, capped at ₹20,00,000"
          assumptions={[
            'Formula assumes coverage under the Payment of Gratuity Act, 1972 and a monthly-rated employee.',
            'Service of more than six months in a year is typically rounded up to a full year for statutory gratuity; enter the completed/rounded years used by your employer.',
            'The statutory ceiling of ₹20 lakh applies; employers may pay more voluntarily or under contract.',
            'Minimum five years of continuous service is generally required, except in cases of death or disablement.',
          ]}
        >
          <SimpleBarChart
            data={[
              { label: 'Formula value', value: result.raw, highlight: false },
              { label: 'Payable', value: result.payable },
            ]}
            seriesLabel="Gratuity"
            height="h-48"
          />
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  12. SIP                                                                   */
/* -------------------------------------------------------------------------- */

function SipCalculator() {
  const [monthly, setMonthly] = useState(10000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);
  const result = useMemo(() => calcSip(monthly, rate, years), [monthly, rate, years]);
  const chartData = result.schedule.map((p) => ({ label: `Y${p.year}`, invested: p.invested, value: p.value }));

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam id="sip-m" label="Monthly SIP amount" value={monthly} onChange={setMonthly} min={500} max={500000} step={500} prefix="₹" />
          <CalcParam id="sip-r" label="Expected annual return" value={rate} onChange={setRate} min={1} max={24} step={0.5} suffix="%" hint="Assumed constant return; market-linked investments can lose value." />
          <CalcParam id="sip-y" label="Investment period" value={years} onChange={(v) => setYears(Math.round(v))} min={1} max={40} step={1} suffix="yrs" />
        </>
      }
      results={
        <ResultCard
          label="Projected maturity value"
          value={formatInr(result.value)}
          sublabel={`${formatInr(monthly)}/month for ${years} year${years === 1 ? '' : 's'} at an assumed ${rate}% p.a.`}
          stats={[
            { label: 'Total invested', value: formatInr(result.invested) },
            { label: 'Estimated gains', value: formatInr(result.gain), tone: 'success' },
            { label: 'Wealth multiple', value: result.invested > 0 ? `${(result.value / result.invested).toFixed(2)}×` : '—' },
            { label: 'Total instalments', value: `${years * 12}` },
          ]}
          print={
            <PrintReportButton
              title="SIP Projection"
              rows={[
                ['Monthly SIP', formatInr(monthly)],
                ['Assumed annual return', `${rate}%`],
                ['Investment period', `${years} years`],
                ['Total invested', formatInr(result.invested)],
                ['Estimated gains', formatInr(result.gain)],
                ['Projected maturity value', formatInr(result.value)],
              ]}
              notes={['Projection assumes a constant return. Mutual fund investments are subject to market risks; returns are not guaranteed.']}
            />
          }
          formula="FV = P × [((1 + i)^n − 1) / i] × (1 + i), where i = annual return / 12 / 100, n = months, P = monthly SIP"
          assumptions={[
            'A fixed amount is invested at the start of every month for the full period.',
            'Returns are assumed constant and compounded monthly; actual market returns will vary and may be negative.',
            'Expense ratios, exit loads, taxes and step-ups are not included.',
            'Mutual fund investments are subject to market risks. Read all scheme-related documents carefully.',
          ]}
        >
          <GrowthProjectionChart data={chartData} investedLabel="Amount invested" valueLabel="Projected value" height="h-56" />
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  13. Fixed deposit                                                         */
/* -------------------------------------------------------------------------- */

function FdCalculator() {
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(7.1);
  const [years, setYears] = useState(5);
  const result = useMemo(() => calcFd(principal, rate, years), [principal, rate, years]);
  const chartData = result.schedule.map((p) => ({ label: `Y${p.year}`, invested: p.invested, value: p.value }));

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam id="fd-p" label="Deposit amount" value={principal} onChange={setPrincipal} min={10000} max={50000000} step={10000} prefix="₹" />
          <CalcParam id="fd-r" label="Interest rate (p.a.)" value={rate} onChange={setRate} min={3} max={9.5} step={0.1} suffix="%" />
          <CalcParam id="fd-y" label="Tenure" value={years} onChange={(v) => setYears(Math.round(v))} min={1} max={20} step={1} suffix="yrs" />
        </>
      }
      results={
        <ResultCard
          label="Maturity value"
          value={formatInr(result.maturity)}
          sublabel={`${formatInr(principal)} at ${rate}% p.a. for ${years} year${years === 1 ? '' : 's'} with quarterly compounding`}
          stats={[
            { label: 'Principal deposited', value: formatInr(principal) },
            { label: 'Interest earned', value: formatInr(result.interest), tone: 'success' },
            { label: 'Effective annual yield', value: `${(((Math.pow(1 + rate / 400, 4) - 1) * 100)).toFixed(2)}%` },
            { label: 'Compounding', value: 'Quarterly' },
          ]}
          print={
            <PrintReportButton
              title="Fixed Deposit Maturity Estimate"
              rows={[
                ['Deposit amount', formatInr(principal)],
                ['Interest rate (p.a.)', `${rate}%`],
                ['Tenure', `${years} years`],
                ['Compounding', 'Quarterly'],
                ['Interest earned', formatInr(result.interest)],
                ['Maturity value', formatInr(result.maturity)],
              ]}
              notes={['Assumes the rate stays unchanged for the tenure and interest is reinvested. TDS and income tax are not deducted.']}
            />
          }
          formula="Maturity = P × (1 + r/4)^(4t), where r = annual interest rate / 100 and t = tenure in years (quarterly compounding)"
          assumptions={[
            'The deposit rate stays fixed for the full tenure; banks may offer cumulative or non-cumulative options.',
            'Interest is compounded quarterly and reinvested with the principal.',
            'Tax deducted at source (TDS) and income tax on interest are not considered.',
            'Premature withdrawal penalties and senior-citizen extra rates are not modelled.',
          ]}
        >
          <GrowthProjectionChart data={chartData} investedLabel="Principal" valueLabel="Maturity value" height="h-48" />
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  14. Compound interest                                                     */
/* -------------------------------------------------------------------------- */

const COMPOUND_FREQ_OPTIONS = [
  { value: '1', label: 'Yearly (1×)' },
  { value: '2', label: 'Half-yearly (2×)' },
  { value: '4', label: 'Quarterly (4×)' },
  { value: '12', label: 'Monthly (12×)' },
];

function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(10);
  const [freq, setFreq] = useState(4);
  const result = useMemo(() => calcCompound(principal, rate, years, freq), [principal, rate, years, freq]);
  const chartData = result.schedule.map((p) => ({ label: `Y${p.year}`, invested: p.invested, value: p.value }));

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam id="ci-p" label="Principal amount" value={principal} onChange={setPrincipal} min={10000} max={50000000} step={10000} prefix="₹" />
          <CalcParam id="ci-r" label="Annual interest rate" value={rate} onChange={setRate} min={3} max={24} step={0.1} suffix="%" />
          <CalcParam id="ci-y" label="Time period" value={years} onChange={(v) => setYears(Math.round(v))} min={1} max={30} step={1} suffix="yrs" />
          <SelectInput
            label="Compounding frequency"
            value={String(freq)}
            onChange={(e) => setFreq(Number(e.target.value))}
            options={COMPOUND_FREQ_OPTIONS}
          />
        </>
      }
      results={
        <ResultCard
          label="Total maturity amount"
          value={formatInr(result.maturity)}
          sublabel={`${formatInr(principal)} at ${rate}% p.a. for ${years} year${years === 1 ? '' : 's'}, compounded ${COMPOUND_FREQ_OPTIONS.find((f) => f.value === String(freq))?.label.toLowerCase()}`}
          stats={[
            { label: 'Principal', value: formatInr(principal) },
            { label: 'Compound interest', value: formatInr(result.interest), tone: 'success' },
            { label: 'Growth multiple', value: principal > 0 ? `${(result.maturity / principal).toFixed(2)}×` : '—' },
            { label: 'Compounding per year', value: `${freq}×` },
          ]}
          print={
            <PrintReportButton
              title="Compound Interest Estimate"
              rows={[
                ['Principal amount', formatInr(principal)],
                ['Annual interest rate', `${rate}%`],
                ['Time period', `${years} years`],
                ['Compounding frequency', `${freq} times per year`],
                ['Compound interest', formatInr(result.interest)],
                ['Total maturity amount', formatInr(result.maturity)],
              ]}
              notes={['Assumes a constant rate and no withdrawals or additional contributions. Taxes are not deducted.']}
            />
          }
          formula="A = P × (1 + r/n)^(n × t), where n = compounding frequency per year and t = years; interest = A − P"
          assumptions={[
            'The annual interest rate remains constant for the full period.',
            'No additional contributions or withdrawals are made during the tenure.',
            'Taxes on interest and inflation are not considered.',
          ]}
        >
          <GrowthProjectionChart data={chartData} investedLabel="Principal" valueLabel="Compounded value" height="h-48" />
        </ResultCard>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Legacy everyday tools                                                     */
/* -------------------------------------------------------------------------- */

function BmiTool() {
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(70);
  const result = useMemo(() => calcBmi(heightCm, weightKg), [heightCm, weightKg]);

  return (
    <CalcLayout
      inputs={
        <>
          <CalcParam id="bmi-h" label="Height" value={heightCm} onChange={(v) => setHeightCm(Math.round(v))} min={120} max={220} step={1} suffix="cm" />
          <CalcParam id="bmi-w" label="Weight" value={weightKg} onChange={(v) => setWeightKg(Math.round(v))} min={30} max={160} step={1} suffix="kg" />
        </>
      }
      results={
        <ResultCard
          label="Body mass index"
          value={`${result.bmi}`}
          sublabel={result.category}
          print={
            <PrintReportButton
              title="BMI Check"
              rows={[
                ['Height', `${heightCm} cm`],
                ['Weight', `${weightKg} kg`],
                ['Body Mass Index', `${result.bmi}`],
                ['Category', result.category],
              ]}
              notes={['BMI is a screening indicator only and is not medical advice. Consult a doctor for a health assessment.']}
            />
          }
          formula="BMI = weight (kg) / height (m)²"
          assumptions={[
            'Adult BMI categories: underweight below 18.5, normal 18.5–24.9, overweight 25–29.9, obese 30 and above.',
            'BMI does not distinguish muscle from fat and may not suit athletes, pregnant women, children or older adults.',
            'This is a general screening indicator, not a medical diagnosis or insurance underwriting decision.',
          ]}
        >
          <BmiGauge bmi={result.bmi} category={result.category} />
        </ResultCard>
      }
    />
  );
}

function RentReceiptTool() {
  const [tenantName, setTenantName] = useState('');
  const [landlordName, setLandlordName] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('25000');
  const [rentMonth, setRentMonth] = useState('');
  const [rentAddress, setRentAddress] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const validate = () => {
    const next: Record<string, string> = {};
    if (tenantName.trim().length < 2) next.tenantName = 'Enter the tenant name.';
    if (landlordName.trim().length < 2) next.landlordName = 'Enter the landlord name.';
    if (rentMonth.trim().length < 3) next.rentMonth = 'Enter the rent period (e.g. December 2026).';
    if (rentAddress.trim().length < 5) next.rentAddress = 'Enter the property address.';
    const rent = Number(monthlyRent);
    if (!Number.isFinite(rent) || rent <= 0 || rent > 10000000) next.monthlyRent = 'Enter a monthly rent between ₹1 and ₹1,00,00,000.';
    setErrors(next);
    return next;
  };

  const rentValue = Number(monthlyRent);
  const rentValid = Number.isFinite(rentValue) && rentValue > 0;

  const printReceipt = () => {
    const next = validate();
    if (Object.keys(next).length > 0) {
      setNotice(null);
      return;
    }
    setNotice('Rent receipt opened in a new window. Use Print / Save as PDF there.');
    openPrintableDocument(
      'Rent Receipt',
      `<table>
        <tr><th>Rent period</th><td><strong>${escapeHtml(rentMonth.trim())}</strong></td></tr>
        <tr><th>Tenant name</th><td>${escapeHtml(tenantName.trim())}</td></tr>
        <tr><th>Property address</th><td>${escapeHtml(rentAddress.trim())}</td></tr>
        <tr><th>Landlord name</th><td>${escapeHtml(landlordName.trim())}</td></tr>
        <tr class="total"><th>Amount received</th><td>${escapeHtml(formatInr(rentValue))}</td></tr>
      </table>
      <p>Received with thanks the sum of <strong>${escapeHtml(formatInr(rentValue))}</strong> from <strong>${escapeHtml(tenantName.trim())}</strong> toward rent for the period stated above.</p>`,
    );
  };

  return (
    <CalcLayout
      inputs={
        <div className="grid gap-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-2">
          <TextInput label="Tenant name" required value={tenantName} onChange={(e) => setTenantName(e.target.value)} error={errors.tenantName} placeholder="e.g. Aarav Sharma" />
          <TextInput label="Landlord name" required value={landlordName} onChange={(e) => setLandlordName(e.target.value)} error={errors.landlordName} placeholder="e.g. Suresh Kulkarni" />
          <TextInput
            label="Monthly rent"
            required
            type="number"
            min={1}
            leadingAddon="₹"
            value={monthlyRent}
            onChange={(e) => setMonthlyRent(e.target.value)}
            error={errors.monthlyRent}
          />
          <TextInput label="Rent period" required value={rentMonth} onChange={(e) => setRentMonth(e.target.value)} error={errors.rentMonth} placeholder="e.g. December 2026" />
          <TextInput
            label="Property address"
            required
            containerClassName="sm:col-span-2"
            value={rentAddress}
            onChange={(e) => setRentAddress(e.target.value)}
            error={errors.rentAddress}
            placeholder="Flat / house, street, city, PIN"
          />
        </div>
      }
      results={
        <div className="rounded-card border border-border bg-background/75 p-5 sm:p-6 dark:bg-[#0c3825]/60">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-deep dark:text-primary">Receipt preview</p>
          <div className="mt-3 rounded-2xl border border-border bg-surface p-4 text-sm text-body">
            <p className="font-display text-base font-extrabold text-heading">RENT RECEIPT — {rentMonth.trim() || 'Period'}</p>
            <p className="mt-2">
              Received with thanks <strong>{rentValid ? formatInr(rentValue) : '₹—'}</strong> from{' '}
              <strong>{tenantName.trim() || 'Tenant name'}</strong> toward rent for{' '}
              <strong>{rentAddress.trim() || 'Property address'}</strong>.
            </p>
            <p className="mt-2 border-t border-border pt-2">
              <strong>Landlord:</strong> {landlordName.trim() || 'Landlord name'}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={printReceipt}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white transition-colors hover:bg-primary-hover"
            >
              <PrinterIcon />
              Print / Save PDF Receipt
            </button>
          </div>
          {notice && <p role="status" className="mt-3 text-xs font-semibold text-success-text">{notice}</p>}
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            A rent receipt is a simple acknowledgement of rent paid. It is not proof of a leave-and-licence agreement and does
            not replace HRA documents your employer may request (such as the landlord’s PAN where applicable).
          </p>
        </div>
      }
    />
  );
}

function InvoiceTool() {
  const [clientName, setClientName] = useState('');
  const [clientGstin, setClientGstin] = useState('');
  const [invoiceItem, setInvoiceItem] = useState('');
  const [invoiceBase, setInvoiceBase] = useState('50000');
  const [gstPct, setGstPct] = useState(18);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const baseValue = Number(invoiceBase);
  const baseValid = Number.isFinite(baseValue) && baseValue > 0;
  const gstAmount = baseValid ? Math.round((baseValue * gstPct) / 100) : 0;
  const total = baseValid ? Math.round(baseValue + gstAmount) : 0;

  const validate = () => {
    const next: Record<string, string> = {};
    if (clientName.trim().length < 2) next.clientName = 'Enter the client or business name.';
    if (invoiceItem.trim().length < 2) next.invoiceItem = 'Describe the service or goods billed.';
    if (!baseValid || baseValue > 100000000) next.invoiceBase = 'Enter a taxable amount between ₹1 and ₹10,00,00,000.';
    if (clientGstin.trim() && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(clientGstin.trim().toUpperCase())) {
      next.clientGstin = 'GSTIN should be 15 characters (e.g. 29ABCDE1234F1Z5) or left blank.';
    }
    setErrors(next);
    return next;
  };

  const printInvoice = () => {
    const next = validate();
    if (Object.keys(next).length > 0) {
      setNotice(null);
      return;
    }
    setNotice('Tax invoice opened in a new window. Use Print / Save as PDF there.');
    openPrintableDocument(
      'Tax Invoice',
      `<table>
        <tr><th>Billed to</th><td><strong>${escapeHtml(clientName.trim())}</strong>${clientGstin.trim() ? `<br/>GSTIN: ${escapeHtml(clientGstin.trim().toUpperCase())}` : ''}</td></tr>
        <tr><th>Description</th><td>${escapeHtml(invoiceItem.trim())}</td></tr>
        <tr><th>Taxable value</th><td>${escapeHtml(formatInr(baseValue))}</td></tr>
        <tr><th>GST (${gstPct}%)</th><td>${escapeHtml(formatInr(gstAmount))}</td></tr>
        <tr class="total"><th>Total payable</th><td>${escapeHtml(formatInr(total))}</td></tr>
      </table>
      <p>This is a simple invoice generated locally for demonstration. It is not a GST-compliant tax invoice unless issued by a registered business with the required particulars.</p>`,
    );
  };

  return (
    <CalcLayout
      inputs={
        <div className="grid gap-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-2">
          <TextInput
            label="Client / business name"
            required
            containerClassName="sm:col-span-2"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            error={errors.clientName}
            placeholder="e.g. Acme Solutions Pvt. Ltd."
          />
          <TextInput
            label="Client GSTIN (optional)"
            value={clientGstin}
            onChange={(e) => setClientGstin(e.target.value.toUpperCase())}
            error={errors.clientGstin}
            placeholder="e.g. 29ABCDE1234F1Z5"
            maxLength={15}
          />
          <SelectInput
            label="GST rate"
            value={String(gstPct)}
            onChange={(e) => setGstPct(Number(e.target.value))}
            options={[
              { value: '0', label: '0%' },
              { value: '5', label: '5%' },
              { value: '12', label: '12%' },
              { value: '18', label: '18%' },
              { value: '28', label: '28%' },
            ]}
          />
          <TextInput
            label="Service / goods description"
            required
            containerClassName="sm:col-span-2"
            value={invoiceItem}
            onChange={(e) => setInvoiceItem(e.target.value)}
            error={errors.invoiceItem}
            placeholder="e.g. Consulting services — November 2026"
          />
          <TextInput
            label="Taxable amount"
            required
            type="number"
            min={1}
            leadingAddon="₹"
            containerClassName="sm:col-span-2"
            value={invoiceBase}
            onChange={(e) => setInvoiceBase(e.target.value)}
            error={errors.invoiceBase}
          />
        </div>
      }
      results={
        <div className="rounded-card border border-border bg-background/75 p-5 sm:p-6 dark:bg-[#0c3825]/60">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-deep dark:text-primary">Invoice preview</p>
          <div className="mt-3 rounded-2xl border border-border bg-surface p-4 text-sm text-body">
            <p className="font-display text-base font-extrabold text-heading">TAX INVOICE PREVIEW</p>
            <dl className="mt-2 space-y-1.5">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Billed to</dt>
                <dd className="text-right font-semibold text-heading">{clientName.trim() || '—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Description</dt>
                <dd className="text-right text-heading">{invoiceItem.trim() || '—'}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-border pt-2">
                <dt className="text-muted">Taxable value</dt>
                <dd className="qc-slashed-zero font-semibold tabular-nums text-heading">{baseValid ? formatInr(baseValue) : '₹—'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">GST ({gstPct}%)</dt>
                <dd className="qc-slashed-zero font-semibold tabular-nums text-heading">{formatInr(gstAmount)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-border pt-2 font-display text-base font-extrabold text-heading">
                <dt>Total payable</dt>
                <dd className="qc-slashed-zero tabular-nums">{formatInr(total)}</dd>
              </div>
            </dl>
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={printInvoice}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white transition-colors hover:bg-primary-hover"
            >
              <PrinterIcon />
              Print / Save PDF Invoice
            </button>
          </div>
          {notice && <p role="status" className="mt-3 text-xs font-semibold text-success-text">{notice}</p>}
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Simple local invoice generator for estimates. GST rates and invoice particulars should be verified with your
            accountant; this is not a GST-compliant tax invoice by itself.
          </p>
        </div>
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export function CalculatorsPage({ onNavigate }: { onNavigate?: (r: PageRoute) => void }) {
  const pageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | CalcCategory>('All');
  const [activeId, setActiveId] = useState<ActiveId>('car-premium');

  useSubpageScrollMotion(pageRef);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CALCULATORS.filter((calc) => {
      if (category !== 'All' && calc.category !== category) return false;
      if (!q) return true;
      return `${calc.title} ${calc.description} ${calc.category} ${calc.keywords}`.toLowerCase().includes(q);
    });
  }, [query, category]);

  const filtersActive = query.trim().length > 0 || category !== 'All';
  const activeMeta = ALL_META[activeId];
  const activeCalc = CALCULATORS.find((c) => c.id === activeId);

  const select = (id: ActiveId) => {
    setActiveId(id);
    window.setTimeout(() => {
      document.getElementById('calculator-workspace')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 40);
  };

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <div ref={pageRef} className="pb-6">
      <PageHero
        eyebrow="Calculators & planning tools"
        title="Calculators that make cover and money easier to plan"
        description="Fourteen insurance and financial calculators with transparent formulas — estimate premiums, plan life cover, compare EMIs and project savings. Every tool recalculates instantly and can be printed or saved as a PDF."
        badge="14 calculators + 3 tools"
        precisionGrid
        breadcrumbs={[
          { label: 'Home', href: '#/' },
          { label: 'Calculators' },
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <PrimaryButton
            onClick={() => {
              if (onNavigate) onNavigate('resources');
              else window.location.hash = '#/resources';
            }}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Read planning guides
          </PrimaryButton>
          <OutlineButton
            onClick={() => {
              document.getElementById('calculator-workspace')?.scrollIntoView({
                behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                block: 'start',
              });
            }}
          >
            Open active calculator
          </OutlineButton>
        </div>
      </PageHero>

      <div className="w-full space-y-10 px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-12">
        {/* Strict 12-Column Directory Bar + Exact Divisor Pill Grid */}
        <section aria-labelledby="calculator-directory-heading" className="space-y-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
            <SectionHeading
              id="calculator-directory-heading"
              eyebrow="Calculator directory"
              title="Find a calculator"
              description="Search or filter across the 12-column index below — your interactive workbench occupies the 5 / 7 workspace beneath."
              className="mb-0 lg:col-span-8"
            />
            <p
              className="qc-slashed-zero text-xs font-bold tabular-nums text-muted lg:col-span-4 lg:text-right"
              aria-live="polite"
            >
              Showing {filtered.length} of {CALCULATORS.length} calculators
              {category !== 'All' ? ` in ${category}` : ''}
              {query.trim() ? ` for “${query.trim()}”` : ''}.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
            <div className="relative lg:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search calculators — e.g. SIP, term, 80D, EMI"
                aria-label="Search calculators"
                className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-9 text-sm font-medium text-heading shadow-xs placeholder:font-normal placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted hover:text-heading"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div
              className="flex flex-wrap items-center gap-2 lg:col-span-8 lg:justify-end"
              role="group"
              aria-label="Filter calculators by category"
            >
              {(['All', ...CALC_CATEGORIES] as const).map((cat) => (
                <ChipButton key={cat} active={category === cat} onClick={() => setCategory(cat)}>
                  {cat}
                  <span className="ml-1.5 opacity-75 qc-slashed-zero tabular-nums">
                    {cat === 'All' ? CALCULATORS.length : CALCULATORS.filter((c) => c.category === cat).length}
                  </span>
                </ChipButton>
              ))}
              {filtersActive && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-full px-3 text-xs font-bold text-brand-deep underline-offset-4 hover:underline dark:text-primary"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No calculators match those filters"
              description="Try a shorter search term or clear the category filter."
              action={<OutlineButton onClick={clearFilters}>Clear filters</OutlineButton>}
            />
          ) : (
            <div className="gsap-stagger-group grid grid-cols-2 gap-2.5 sm:grid-cols-6 lg:grid-cols-12">
              {filtered.map((calc, index) => {
                const Icon = calc.icon;
                const active = activeId === calc.id;
                const colSpanClass =
                  filtered.length === 14
                    ? index < 8
                      ? 'col-span-1 sm:col-span-3 lg:col-span-3'
                      : 'col-span-1 sm:col-span-2 lg:col-span-2'
                    : filtered.length === 1
                      ? 'col-span-2 sm:col-span-6 lg:col-span-12'
                      : filtered.length === 2
                        ? 'col-span-1 sm:col-span-3 lg:col-span-6'
                        : filtered.length === 3
                          ? 'col-span-1 sm:col-span-2 lg:col-span-4'
                          : filtered.length === 4
                            ? 'col-span-1 sm:col-span-3 lg:col-span-3'
                            : 'col-span-1 sm:col-span-3 lg:col-span-4';

                return (
                  <button
                    key={calc.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => select(calc.id)}
                    className={`${colSpanClass} gsap-stagger-item group relative flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border p-3.5 text-left transition-[color,background-color,border-color] duration-150 ${active
                      ? 'border-[#17523a] bg-[#072b1c] text-white shadow-[var(--shadow-card)] dark:border-primary dark:bg-[#0c3825]'
                      : 'border-border bg-surface hover:border-primary/65 hover:bg-primary-soft/30 dark:hover:bg-[#0c3825]/80'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${active
                          ? 'bg-primary text-white'
                          : 'bg-primary-soft text-brand-deep dark:bg-[#0c3825] dark:text-[#f29a63]'
                          }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      {active ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#f29a63]" aria-hidden="true" />
                      ) : (
                        <span className="font-mono text-[11px] font-medium text-muted">
                          {calc.category.split(' ')[0]}
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-display text-xs font-semibold leading-snug ${active ? 'text-white' : 'text-heading'
                        }`}
                    >
                      {calc.title}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 12-Column Aligned Everyday Tools Row */}
          <div className="grid grid-cols-1 items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5 sm:px-5 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h3 className="font-display text-sm font-semibold text-heading">Everyday tools</h3>
              <p className="text-xs text-muted">BMI screening check, printable rent receipt &amp; GST invoice builder.</p>
            </div>
            <div
              role="tablist"
              aria-label="Everyday tools"
              className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:col-span-7"
            >
              {TOOLS.map((tool) => {
                const Icon = tool.icon;
                const active = activeId === tool.id;
                return (
                  <button
                    key={tool.id}
                    id={`tool-tab-${tool.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls="calculator-workspace"
                    onClick={() => select(tool.id)}
                    className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition-colors ${active
                      ? 'border-[#072b1c] bg-[#072b1c] text-white dark:border-primary dark:bg-[#0c3825]'
                      : 'border-border bg-background text-body hover:border-primary hover:text-heading'
                      }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#f29a63]' : 'text-primary'}`} aria-hidden="true" />
                    <span>{tool.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Full-Width 12-Column Calculator Workbench (5 / 7 Split) */}
        <section
          id="calculator-workspace"
          aria-labelledby="calculator-workspace-heading"
          className="gsap-workbench-stage relative scroll-mt-24 overflow-hidden rounded-[28px] border border-border bg-surface p-5 shadow-card sm:p-8"
        >
          <div
            aria-hidden="true"
            className="gsap-scroll-rule pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-primary"
            style={{ transform: 'scaleX(0)' }}
          />
          <div className="grid grid-cols-1 gap-4 border-b border-border pb-5 lg:grid-cols-12 lg:items-center">
            <div className="flex items-start gap-4 lg:col-span-9">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-[var(--shadow-primary)]">
                {activeCalc ? (
                  <activeCalc.icon className="h-6 w-6" aria-hidden="true" />
                ) : (
                  (() => {
                    const ToolIcon = TOOLS.find((t) => t.id === activeId)?.icon ?? Calculator;
                    return <ToolIcon className="h-6 w-6" aria-hidden="true" />;
                  })()
                )}
              </span>
              <div>
                <span className="type-overline inline-flex items-center rounded-full border border-primary/35 bg-primary-soft px-2.5 py-0.5 text-brand-deep dark:bg-[#0c3825] dark:text-[#f29a63]">
                  <TextDecode key={activeId} text={activeCalc ? activeCalc.category : 'Everyday tool'} triggerOnView={false} />
                </span>
                <h2
                  id="calculator-workspace-heading"
                  className="mt-1.5 font-display text-[clamp(1.375rem,2.2vw,1.75rem)] font-extrabold leading-[1.18] tracking-[-0.025em] text-heading"
                >
                  {activeMeta.title}
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-body">{activeMeta.description}</p>
              </div>
            </div>
            <div className="flex lg:col-span-3 lg:justify-end">
              <span className="rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] font-bold text-muted">
                <TextDecode key={`mode-${activeId}`} text="5 / 7 GRID · LIVE FORMULA" triggerOnView={false} />
              </span>
            </div>
          </div>

          <motion.div
            key={activeId}
            initial={reducedMotion ? false : { y: 8 }}
            animate={reducedMotion ? undefined : { y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6"
          >
            {activeId === 'car-premium' && <MotorPremiumEstimator kind="car" />}
            {activeId === 'bike-premium' && <MotorPremiumEstimator kind="bike" />}
            {activeId === 'health-cover' && <HealthCoverEstimator />}
            {activeId === 'term' && <TermInsuranceCalculator />}
            {activeId === 'emi' && <EmiCalculator />}
            {activeId === 'income' && <IncomeTaxCalculator />}
            {activeId === 'tax80d' && <Ded80DCalculator />}
            {activeId === 'hra' && <HraCalculator />}
            {activeId === 'epf' && <EpfCalculator />}
            {activeId === 'ppf' && <PpfCalculator />}
            {activeId === 'gratuity' && <GratuityCalculator />}
            {activeId === 'sip' && <SipCalculator />}
            {activeId === 'fd' && <FdCalculator />}
            {activeId === 'compound' && <CompoundInterestCalculator />}
            {activeId === 'bmi' && <BmiTool />}
            {activeId === 'rent' && <RentReceiptTool />}
            {activeId === 'invoice' && <InvoiceTool />}
          </motion.div>
        </section>

        {/* Disclaimer */}
        <BentoCard padding="md" className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep dark:bg-[#0c3825] dark:text-primary">
            <Info className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="text-xs leading-relaxed text-body">
            <p className="font-display text-sm font-bold text-heading">Important disclaimer</p>
            <p className="mt-1">
              All calculators are planning and education tools. Insurance estimates are indicative and do not constitute an
              offer, quote or contract of insurance. Tax calculators reflect stated assumptions and are not tax advice. Loan,
              investment and savings projections are illustrations, not guarantees. Binding terms come only from the authorised
              insurer, lender, employer or tax authority.
            </p>
          </div>
        </BentoCard>
      </div>
    </div>
  );
}
