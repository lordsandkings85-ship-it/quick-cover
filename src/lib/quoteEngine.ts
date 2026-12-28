import { ProductTabId } from '../data/insuranceData';

/**
 * Local, deterministic indicative quote engine.
 * Values are planning estimates only — never binding insurer offers. GST is
 * applied at an assumed 18% for illustration; final taxes and rates come from
 * the authorised insurer's proposal schedule.
 */
export interface QuoteInputs {
  tab: ProductTabId;
  identifier: string;
  mobile: string;
  vehicleAgeYears?: number;
  ncbPct?: number;
  members?: string[];
  tripDays?: number;
  destination?: string;
  homeValueLakhs?: number;
  selectedAddons?: string[];
  lifeAge?: number;
  lifeCoverLakhs?: number;
  lifeTobacco?: boolean;
  businessTurnoverLakhs?: number;
  businessType?: string;
}

export interface CalculatedPlan {
  id: 'base' | 'standard' | 'plus';
  name: string;
  description: string;
  sumInsuredLabel: string;
  basePremium: number;
  ncbDiscount: number;
  addonTotal: number;
  gstPct: number;
  gstAmount: number;
  totalPremium: number;
  billingCycle: 'yr' | 'mo' | 'trip';
  features: string[];
  recommended: boolean;
}

export const QUOTE_DISCLAIMER =
  'Indicative estimate only. Premiums, taxes, coverage and issuance are subject to the authorised insurer\'s underwriting and policy wording.';

export const MOTOR_ADDONS = [
  { id: 'zdep', label: 'Zero Depreciation', price: 1180 },
  { id: 'rsa', label: 'Roadside Assistance', price: 320 },
  { id: 'eng', label: 'Engine Protection', price: 840 },
  { id: 'rti', label: 'Return to Invoice (RTI)', price: 1050 },
  { id: 'cons', label: 'Consumables Cover', price: 520 },
  { id: 'key', label: 'Key Replacement', price: 410 },
  { id: 'ncb', label: 'NCB Protection', price: 690 },
];

const GST_RATE = 0.18;

function withTax(
  base: Omit<CalculatedPlan, 'gstPct' | 'gstAmount' | 'totalPremium'>,
  gstRate = GST_RATE,
): CalculatedPlan {
  const taxable = Math.max(0, base.basePremium - base.ncbDiscount + base.addonTotal);
  const gstAmount = Math.round(taxable * gstRate);
  return { ...base, gstPct: Math.round(gstRate * 100), gstAmount, totalPremium: taxable + gstAmount };
}

export function calculateQuotes(input: QuoteInputs): CalculatedPlan[] {
  const isMotor = input.tab === 'car' || input.tab === 'bike' || input.tab === 'renewals';
  const age = Math.max(0, Math.min(15, input.vehicleAgeYears ?? 2));
  const ncb = Math.max(0, Math.min(90, input.ncbPct ?? 20));
  const addonIds = input.selectedAddons ?? [];

  if (isMotor) {
    const isBike = input.tab === 'bike';
    const depFactor = Math.max(0.35, 1 - age * 0.08);
    const idvLakhs = isBike ? Number((0.85 * depFactor).toFixed(2)) : Number((9.5 * depFactor).toFixed(1));
    const odBase = isBike ? Math.round(980 * depFactor) : Math.round(6200 * depFactor);
    const tpBase = isBike ? 714 : 3416;
    const ncbDiscount = Math.round((odBase * ncb) / 100);
    const addonTotal = MOTOR_ADDONS.filter((a) => addonIds.includes(a.id)).reduce((s, a) => s + a.price, 0);

    const build = (
      id: CalculatedPlan['id'],
      name: string,
      description: string,
      subBase: number,
      subNcb: number,
      subAddon: number,
      features: string[],
      recommended = false,
    ): CalculatedPlan =>
      withTax({
        id,
        name,
        description,
        sumInsuredLabel: id === 'base' ? 'Statutory TP limit' : `₹${idvLakhs} Lakh IDV`,
        basePremium: subBase,
        ncbDiscount: subNcb,
        addonTotal: subAddon,
        billingCycle: 'yr',
        features,
        recommended,
      });

    return [
      build('base', 'Third-Party Cover', 'Mandatory legal liability for third-party injury and property damage.', tpBase, 0, 0, [
        'Third-party liability protection',
        'Valid across India',
        'Digital policy schedule',
      ]),
      build(
        'standard',
        'Comprehensive Plan',
        'Combines own-damage protection with third-party liability.',
        odBase + tpBase,
        ncbDiscount,
        addonTotal,
        ['Own damage + third-party cover', 'Optional add-ons available', `${ncb}% NCB applied to own damage`],
        true,
      ),
      build(
        'plus',
        'Comprehensive Plus',
        'Comprehensive structure with an illustrative enhanced add-on bundle.',
        Math.round((odBase + tpBase) * 1.18),
        ncbDiscount,
        addonTotal + 450,
        ['Higher indicative add-on bundle', 'Review final add-ons before purchase', 'Subject to insurer underwriting'],
      ),
    ];
  }

  if (input.tab === 'health') {
    const memberCount = input.members?.length ?? 1;
    const baseMo = Math.round(490 + (memberCount - 1) * 320);
    return [
      withTax({
        id: 'base',
        name: 'Essential Hospitalisation',
        description: 'Core inpatient hospitalisation cover with standard room eligibility.',
        sumInsuredLabel: '₹5 Lakh sum insured',
        basePremium: baseMo,
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'mo',
        features: [`${memberCount} member(s) indicated`, 'Inpatient hospitalisation', 'Waiting periods apply'],
        recommended: false,
      }),
      withTax({
        id: 'standard',
        name: 'Family Health Shield',
        description: 'Higher sum insured with room-rent options and restoration where offered.',
        sumInsuredLabel: '₹15 Lakh sum insured',
        basePremium: Math.round(baseMo * 1.55),
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'mo',
        features: ['Higher sum insured bracket', 'Pre & post-hospitalisation', 'Daycare procedures'],
        recommended: true,
      }),
      withTax({
        id: 'plus',
        name: 'Health + Wellness',
        description: 'Illustrative plan with OPD or wellness options depending on insurer.',
        sumInsuredLabel: '₹25 Lakh sum insured',
        basePremium: Math.round(baseMo * 2.1),
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'mo',
        features: ['Higher sum insured bracket', 'Optional OPD / wellness rider', 'Annual health check-up option'],
        recommended: false,
      }),
    ];
  }

  if (input.tab === 'life') {
    const lifeAge = Math.max(18, Math.min(65, input.lifeAge ?? 30));
    const coverLakhs = Math.max(25, Math.min(500, input.lifeCoverLakhs ?? 100));
    const tobaccoFactor = input.lifeTobacco ? 1.35 : 1;
    const ageFactor = Math.max(0.55, 1 + (lifeAge - 25) * 0.045);
    const annualBase = Math.round((coverLakhs * 95 * ageFactor * tobaccoFactor + 900) / 10) * 10;
    const monthly = (annual: number) => Math.round(annual / 12);

    return [
      withTax({
        id: 'base',
        name: 'Term Lite',
        description: 'Straightforward level term cover for income replacement.',
        sumInsuredLabel: `₹${coverLakhs} Lakh life cover`,
        basePremium: monthly(annualBase * 0.85),
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'mo',
        features: ['Level death benefit', 'Nominee payout', 'Medical underwriting applies'],
        recommended: false,
      }),
      withTax({
        id: 'standard',
        name: 'Term Protect',
        description: 'Balanced term plan with optional riders at proposal stage.',
        sumInsuredLabel: `₹${coverLakhs} Lakh life cover`,
        basePremium: monthly(annualBase),
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'mo',
        features: ['Level death benefit', 'Rider eligibility subject to terms', 'Age & tobacco load applied'],
        recommended: true,
      }),
      withTax({
        id: 'plus',
        name: 'Term Protect Plus',
        description: 'Illustrative wider protection with higher assumed cover or rider loading.',
        sumInsuredLabel: `₹${Math.round(coverLakhs * 1.25)} Lakh life cover`,
        basePremium: monthly(annualBase * 1.32),
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'mo',
        features: ['Higher illustrative cover', 'Accidental / critical illness riders', 'Full medical underwriting'],
        recommended: false,
      }),
    ];
  }

  if (input.tab === 'travel') {
    const days = Math.max(1, Math.min(365, input.tripDays ?? 7));
    const destination = input.destination ?? '';
    const regionFactor = destination.includes('USA') || destination.includes('Canada')
      ? 1.6
      : destination.includes('Europe') || destination.includes('Schengen')
        ? 1.25
        : 1.0;
    const base = Math.round((225 + days * 52) * regionFactor);
    return [
      withTax({
        id: 'base',
        name: 'Travel Essential',
        description: 'Basic medical and baggage protection for short trips.',
        sumInsuredLabel: '$50K medical (indicative)',
        basePremium: Math.round(base * 0.78),
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'trip',
        features: [`${days} days coverage`, 'Emergency medical expenses', 'Baggage delay / loss option'],
        recommended: false,
      }),
      withTax({
        id: 'standard',
        name: 'Travel Explorer',
        description: 'Balanced medical, trip delay and cancellation protection.',
        sumInsuredLabel: '$250K medical (indicative)',
        basePremium: base,
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'trip',
        features: [`${days} days coverage`, 'Trip cancellation / interruption', 'Emergency evacuation'],
        recommended: true,
      }),
      withTax({
        id: 'plus',
        name: 'Student / Worldwide',
        description: 'Illustrative higher-limit cover for students or longer trips.',
        sumInsuredLabel: '$500K medical (indicative)',
        basePremium: Math.round(base * 1.45),
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'trip',
        features: [`${days} days coverage`, 'Higher medical limit', 'Study interruption option'],
        recommended: false,
      }),
    ];
  }

  if (input.tab === 'business') {
    const turnoverLakhs = Math.max(5, Math.min(5000, input.businessTurnoverLakhs ?? 50));
    const base = Math.round(3500 + turnoverLakhs * 28);
    return [
      withTax({
        id: 'base',
        name: 'Shop / Office Shield',
        description: 'Core property, fire and burglary cover for a single premises.',
        sumInsuredLabel: 'Indicative property limit',
        basePremium: base,
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'yr',
        features: ['Building / stock / contents options', 'Fire & allied perils', 'Underwriter review applies'],
        recommended: false,
      }),
      withTax({
        id: 'standard',
        name: 'Business Complete',
        description: 'Property plus public liability and optional employee cover.',
        sumInsuredLabel: 'Indicative property + liability',
        basePremium: Math.round(base * 1.45),
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'yr',
        features: ['Property & stock cover', 'Public liability option', 'Risk inspection may apply'],
        recommended: true,
      }),
      withTax({
        id: 'plus',
        name: 'Enterprise Risk',
        description: 'Illustrative structure for liability, cyber and business interruption review.',
        sumInsuredLabel: 'Custom underwriting',
        basePremium: Math.round(base * 2.1),
        ncbDiscount: 0,
        addonTotal: 0,
        billingCycle: 'yr',
        features: ['Professional indemnity / cyber review', 'Business interruption option', 'Subject to survey & acceptance'],
        recommended: false,
      }),
    ];
  }

  // Home insurance
  const lakhs = Math.max(10, Math.min(250, input.homeValueLakhs ?? 50));
  const base = Math.round(150 + lakhs * 12);
  const makeHome = (
    id: CalculatedPlan['id'],
    name: string,
    mult: number,
    si: string,
    desc: string,
    features: string[],
    rec = false,
  ): CalculatedPlan =>
    withTax({
      id,
      name,
      description: desc,
      sumInsuredLabel: si,
      basePremium: Math.round(base * mult),
      ncbDiscount: 0,
      addonTotal: 0,
      billingCycle: 'yr',
      features,
      recommended: rec,
    });
  return [
    makeHome('base', 'Structure Only', 0.72, `₹${lakhs}L building`, 'Fire, lightning, flood and earthquake protection for the home structure.', [
      'Natural calamities',
      'Fire & explosion',
      'Building reconstruction basis',
    ]),
    makeHome(
      'standard',
      'Structure + Contents',
      1.0,
      `₹${lakhs}L total`,
      'Protects the building plus household furniture, appliances and contents.',
      ['Structure + contents', 'Burglary & theft option', 'Underinsurance clauses apply'],
      true,
    ),
    makeHome(
      'plus',
      'Home Complete',
      1.35,
      `₹${lakhs}L + rent option`,
      'Illustrative wider cover with alternate accommodation and valuables options.',
      ['Alternate rent option', 'Valuables / jewellery rider option', 'Survey may be required'],
    ),
  ];
}
