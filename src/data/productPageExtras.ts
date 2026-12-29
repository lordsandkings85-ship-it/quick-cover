import type { ComparisonColumn, ComparisonRow } from '../components/ui';
import type { ProductSlug } from './productCatalogDetails';

export interface ExtraCard {
  title: string;
  description: string;
}

export interface ProductPageExtras {
  benefits: ExtraCard[];
  addonDescriptions: Record<string, string>;
  claimSteps: ExtraCard[];
  highlights: ExtraCard[];
  comparison?: { columns: ComparisonColumn[]; rows: ComparisonRow[] };
  waitingPeriods?: ExtraCard[];
  premiumFactors?: ExtraCard[];
  coverageGroups?: ExtraCard[];
}

export const CLAIM_PROCESS_STEPS: ExtraCard[] = [
  {
    title: '1. Intimate the insurer',
    description: 'Report the incident as soon as reasonably possible through the insurer or intermediary channel and note the claim reference.',
  },
  {
    title: '2. Submit required documents',
    description: 'Provide the claim form, policy details, identity proof, and incident-specific documents such as FIR, discharge summary or repair estimate.',
  },
  {
    title: '3. Assessment or survey',
    description: 'The insurer may appoint a surveyor, seek medical records or request additional clarification to assess the claim against policy terms.',
  },
  {
    title: '4. Decision and settlement',
    description: 'The authorised insurer decides admissibility, deductions and settlement. Approval and timelines depend on policy wording and claim facts.',
  },
];

const MOTOR_COMPARISON: { columns: ComparisonColumn[]; rows: ComparisonRow[] } = {
  columns: [
    { id: 'tp', label: 'Third-Party Only' },
    { id: 'comp', label: 'Comprehensive', highlight: true },
  ],
  rows: [
    { feature: 'Third-party injury & property liability', values: { tp: true, comp: true } },
    { feature: 'Own accidental damage & theft', values: { tp: false, comp: true } },
    { feature: 'Natural calamities (flood, storm, quake)', values: { tp: false, comp: true } },
    { feature: 'Optional add-ons such as Zero Depreciation', values: { tp: false, comp: true } },
    { feature: 'Indicative premium level', values: { tp: 'Lower', comp: 'Higher, depends on IDV & add-ons' } },
  ],
};

export const PRODUCT_PAGE_EXTRAS: Record<ProductSlug, ProductPageExtras> = {
  motor: {
    benefits: [
      { title: 'One suite across vehicle types', description: 'Compare private car, two-wheeler and commercial vehicle cover without switching between unrelated tools.' },
      { title: 'Clear liability vs own-damage split', description: 'Understand which losses are statutory third-party liabilities and which are optional own-damage protections.' },
    ],
    addonDescriptions: {
      'Zero Depreciation': 'Waives depreciation on eligible replaced parts during a claim, subject to insurer terms.',
      'Roadside Assistance (24x7)': 'Roadside help such as towing or jump-start where offered by the insurer.',
      'Engine Protection': 'Covers eligible engine or gearbox damage from water ingress or oil leakage, subject to conditions.',
      'Return to Invoice (RTI)': 'Bridges the gap between IDV and original invoice value for eligible total loss or theft claims.',
      'Consumables Cover': 'Covers eligible consumables such as oils, nuts, bolts and coolants during covered repairs.',
      'Key Replacement': 'Covers eligible cost of replacing lost or stolen vehicle keys.',
      'NCB Protection': 'Helps preserve accrued No Claim Bonus after a single claim, subject to insurer rules.',
    },
    claimSteps: CLAIM_PROCESS_STEPS,
    highlights: [
      { title: 'Third-party liability is mandatory', description: 'Driving without at least a valid third-party policy is a statutory violation in India.' },
      { title: 'Own damage is optional, but valuable', description: 'Comprehensive cover protects your vehicle against accidents, theft, fire and listed natural calamities.' },
    ],
    comparison: MOTOR_COMPARISON,
  },
  car: {
    benefits: [
      { title: 'IDV clarity before you buy', description: 'See how Insured Declared Value is linked to your car’s age and ex-showroom value.' },
      { title: 'NCB continuity for claim-free years', description: 'Understand how No Claim Bonus reduces the own-damage premium and how it can be protected.' },
      { title: 'Add-ons for modern cars and EVs', description: 'Review Zero Depreciation, engine protection and other optional covers for repair-cost predictability.' },
      { title: 'Cashless garage access where available', description: 'Authorised insurers may offer cashless repairs at network garages, subject to approval.' },
    ],
    addonDescriptions: {
      'Zero Depreciation': 'Waives depreciation on eligible plastic, rubber, glass and metal parts during a covered claim.',
      'Engine & Gearbox Cover': 'Protects eligible engine and gearbox damage caused by water ingress, oil leakage or accident, as per policy terms.',
      'Return to Invoice': 'Pays the gap between IDV and the original invoice value (including eligible taxes) for total loss or theft.',
      'Consumables Cover': 'Covers eligible non-replaceable consumables such as engine oil, coolant, nuts and bolts during covered repairs.',
      'Key & Lock Replacement': 'Reimburses eligible costs for replacing lost or damaged car keys and lock sets.',
      'Roadside Assistance': 'Provides assistance such as towing, fuel delivery, jump-start or flat-tyre help where offered.',
      'NCB Protection': 'Preserves your accumulated No Claim Bonus after one claim during the policy year, subject to insurer conditions.',
      'Tyre Protection': 'Covers eligible damage to tyres and tubes such as cuts, bursts or bulges not caused by normal wear, as per insurer terms.',
      'Personal Belongings Cover': 'Covers eligible loss or damage to specified personal items inside the locked vehicle, subject to sub-limits and exclusions.',
    },
    claimSteps: CLAIM_PROCESS_STEPS,
    highlights: [
      { title: 'Registration number required', description: 'Enter your vehicle registration number in the quote form to get a more relevant indicative estimate.' },
      { title: 'Compare TP and comprehensive', description: 'Third-party is the legal minimum; comprehensive adds protection for your own car.' },
    ],
    comparison: MOTOR_COMPARISON,
  },
  bike: {
    benefits: [
      { title: 'Affordable statutory third-party cover', description: 'Meet the legal requirement for two-wheelers with a clear third-party liability option.' },
      { title: 'Own-damage protection for daily commutes', description: 'Comprehensive cover protects against accidents, theft, fire and listed natural calamities.' },
      { title: 'Multi-year options where offered', description: 'New two-wheelers may be eligible for multi-year third-party or package covers, subject to insurer availability.' },
      { title: 'EV-friendly information', description: 'Review add-ons relevant to electric scooters and bikes, including battery-related cover where offered.' },
    ],
    addonDescriptions: {
      'Zero Depreciation': 'Waives depreciation on eligible replaced parts during a claim, useful for newer two-wheelers.',
      'Roadside Assistance': 'Help with towing, jump-start or on-road breakdown support where offered by the insurer.',
      'Return to Invoice': 'Bridges the gap between IDV and original invoice value for eligible theft or total-loss claims.',
      'Personal Accident Cover': 'Provides eligible accidental death or disability benefits for the owner-driver, subject to limits.',
    },
    claimSteps: CLAIM_PROCESS_STEPS,
    highlights: [
      { title: 'Registration details matter', description: 'Share registration number, manufacturer, model, year and fuel type for a relevant estimate.' },
      { title: 'Expired policy? Expect inspection', description: 'If your previous policy has lapsed, the insurer may require a self-inspection before own-damage cover restarts.' },
    ],
    comparison: MOTOR_COMPARISON,
  },
  health: {
    benefits: [
      { title: 'Protection beyond employer cover', description: 'Independent health cover stays with you if you change jobs or retire.' },
      { title: 'Family floater pooling', description: 'A single sum insured can be shared across eligible family members, subject to insurer rules.' },
      { title: 'Cashless access where available', description: 'Authorised insurers may settle approved treatment directly with network hospitals.' },
      { title: 'Tax deduction eligibility', description: 'Premiums may qualify under Section 80D, subject to prevailing tax law and eligible limits.' },
    ],
    addonDescriptions: {
      'Consumables Cover': 'Covers eligible non-payable items such as gloves, syringes and PPE used during hospitalisation.',
      'Critical Illness Rider': 'Pays a lump sum on diagnosis of listed critical illnesses, subject to waiting periods and definitions.',
      'OPD Cover': 'Covers eligible outpatient consultations, diagnostics and pharmacy expenses as defined in the plan.',
      'Maternity Cover (subject to waiting period)': 'Covers eligible maternity and newborn expenses after the stated waiting period.',
      'Annual Health Check-up': 'Provides a periodic preventive health check-up as specified in the policy.',
    },
    claimSteps: CLAIM_PROCESS_STEPS,
    highlights: [
      { title: 'Individual vs family floater', description: 'Individual plans cover one person; family floaters share one sum insured across listed members.' },
      { title: 'Network hospital info', description: 'Network lists differ by insurer and change over time. Always confirm cashless status with the insurer or hospital before admission.' },
    ],
    waitingPeriods: [
      { title: 'Initial waiting period', description: 'Typically 30 days for most illnesses, except accidental hospitalisation. Exact terms are in the policy wording.' },
      { title: 'Specific illness waiting period', description: 'Commonly 1–2 years for listed ailments such as hernia, cataracts or joint replacement, depending on the plan.' },
      { title: 'Pre-existing disease (PED) waiting period', description: 'Commonly 2–4 years depending on the insurer and product. Disclosure is mandatory for claims to be assessed fairly.' },
      { title: 'Maternity waiting period', description: 'Usually 2–4 years where maternity cover is included; sub-limits and conditions apply.' },
    ],
    premiumFactors: [
      { title: 'Age of insured members', description: 'Premiums generally rise with age at entry and renewal.' },
      { title: 'Sum insured & city', description: 'Higher cover and metro city zones typically increase premiums.' },
      { title: 'Family size & plan type', description: 'More members, OPD or no-copay plans generally cost more.' },
      { title: 'Medical history & lifestyle', description: 'Disclosures affect underwriting, loading or exclusions.' },
    ],
  },
  life: {
    benefits: [
      { title: 'Income replacement for dependants', description: 'A term plan pays a defined sum to your nominee if you pass away during the policy term.' },
      { title: 'Affordable high cover', description: 'Pure term plans typically provide large cover at lower premiums than savings-linked plans.' },
      { title: 'Nominee protection', description: 'The death benefit is paid to the registered nominee, subject to policy terms and claim assessment.' },
      { title: 'Riders for added protection', description: 'Optional riders may cover critical illness, accidental death or premium waiver, subject to underwriting.' },
    ],
    addonDescriptions: {
      'Accidental Death Benefit Rider': 'Pays an additional defined benefit for accidental death, subject to rider terms.',
      'Critical Illness Rider': 'Pays a lump sum on diagnosis of listed critical illnesses, subject to waiting periods.',
      'Waiver of Premium Rider': 'Waives future premiums on meeting defined disability or illness conditions.',
      'Permanent Disability Rider': 'Pays a defined benefit on permanent disability as specified in the rider wording.',
    },
    claimSteps: CLAIM_PROCESS_STEPS,
    highlights: [
      { title: 'What is term insurance?', description: 'A pure protection plan covering a fixed period. If the life insured dies during the term, the nominee receives the sum assured; there is usually no maturity payout.' },
      { title: 'Disclose health and lifestyle accurately', description: 'Non-disclosure of tobacco use, occupation or medical history can affect claim outcomes.' },
    ],
    premiumFactors: [
      { title: 'Age at entry', description: 'Younger entrants generally pay lower premiums for the same cover.' },
      { title: 'Cover amount & policy term', description: 'Higher cover and longer terms increase the premium.' },
      { title: 'Tobacco or nicotine use', description: 'Tobacco users typically pay higher premiums.' },
      { title: 'Occupation & health history', description: 'Hazardous occupations or pre-existing conditions may lead to loading or exclusions.' },
    ],
  },
  travel: {
    benefits: [
      { title: 'Emergency medical protection abroad', description: 'Helps with eligible overseas hospitalisation costs that your regular health policy may not cover.' },
      { title: 'Trip disruption support', description: 'Covers eligible trip cancellation, curtailment or missed connection costs as defined in the plan.' },
      { title: 'Baggage and passport assistance', description: 'Reimburses eligible checked-in baggage loss or delay and provides assistance for lost passports.' },
      { title: 'Schengen-compliant options', description: 'Eligible plans meet the minimum Schengen emergency medical cover requirement; confirm on the insurer certificate.' },
    ],
    addonDescriptions: {
      'Adventure Sports Cover': 'Extends cover to listed adventure activities, subject to conditions and exclusions.',
      'Home Burglary While Away': 'Covers eligible theft of contents at your home while you are travelling.',
      'Study Interruption (Student)': 'Covers eligible costs if studies are interrupted for a covered reason.',
      'PED Emergency Extension': 'Extends emergency cover to declared pre-existing conditions, subject to waiting periods and limits.',
    },
    claimSteps: CLAIM_PROCESS_STEPS,
    highlights: [
      { title: 'Medical emergency support', description: 'Contact the insurer’s 24×7 assistance number before planned treatment or as soon as possible in an emergency.' },
      { title: 'Trip cancellation cover', description: 'Cancellation benefits apply only for listed covered reasons, with exclusions and documentation requirements.' },
    ],
    comparison: {
      columns: [
        { id: 'domestic', label: 'Domestic Travel' },
        { id: 'intl', label: 'International Travel', highlight: true },
      ],
      rows: [
        { feature: 'Emergency medical expenses', values: { domestic: 'Limited sum insured', intl: 'Higher limits, plan-specific' } },
        { feature: 'Trip cancellation / delay', values: { domestic: true, intl: true } },
        { feature: 'Checked-in baggage loss', values: { domestic: true, intl: true } },
        { feature: 'Passport loss assistance', values: { domestic: false, intl: true } },
        { feature: 'Schengen visa compliance', values: { domestic: false, intl: 'Eligible plans' } },
      ],
    },
  },
  home: {
    benefits: [
      { title: 'Building reconstruction protection', description: 'Covers eligible cost to rebuild or repair the structure after fire or natural calamities.' },
      { title: 'Household contents cover', description: 'Protects furniture, electronics, appliances and other contents against listed perils.' },
      { title: 'Burglary protection where opted', description: 'Covers eligible loss from forcible entry or theft as defined in the policy.' },
      { title: 'Alternative accommodation option', description: 'Some plans pay for temporary accommodation if the home becomes uninhabitable after an insured event.' },
    ],
    addonDescriptions: {
      'Jewellery & Valuables Cover': 'Covers listed jewellery and valuables up to agreed limits, often requiring valuation.',
      'Portable Electronics': 'Covers eligible laptops, phones or other portable devices against listed perils.',
      'Earthquake & Terrorism Extension': 'Adds earthquake or terrorism cover where excluded or sub-limited in the base plan.',
      'Loss of Rent': 'Compensates eligible rental income lost when the insured property becomes uninhabitable.',
    },
    claimSteps: CLAIM_PROCESS_STEPS,
    highlights: [
      { title: 'Building & contents', description: 'Insure the building for reconstruction cost (not land value) and contents for replacement value.' },
      { title: 'Fire & natural disasters', description: 'Fire, lightning, explosion, flood, storm and earthquake cover depends on the chosen plan and wording.' },
      { title: 'Burglary cover', description: 'Requires evidence of forcible entry and may have separate limits for valuables.' },
      { title: 'Underinsurance matters', description: 'If the sum insured is lower than actual value, claim payouts may be reduced proportionately.' },
    ],
  },
  business: {
    benefits: [
      { title: 'Protection for business assets', description: 'Covers eligible property, stock, equipment and business interruption losses.' },
      { title: 'Liability protection', description: 'Public liability and professional indemnity guard against third-party claims arising from your operations.' },
      { title: 'Cyber risk options', description: 'Covers eligible cyber incidents such as data breach response, restoration and extortion where offered.' },
      { title: 'Employee protection', description: 'Group health, personal accident and workmen compensation options for eligible employees.' },
    ],
    addonDescriptions: {
      'Business Interruption': 'Covers eligible loss of profit or increased cost of working following an insured property damage event.',
      'Fidelity Guarantee': 'Covers eligible financial loss caused by employee fraud or dishonesty.',
      'Electronic Equipment Cover': 'Covers computers and electronic equipment against listed perils and breakdown, as defined.',
      'Directors & Officers (D&O)': 'Covers eligible liability claims against directors and officers for wrongful acts.',
    },
    claimSteps: CLAIM_PROCESS_STEPS,
    highlights: [
      { title: 'Underwriting review for complex risks', description: 'Commercial quotes are indicative; complex risks may require inspection or underwriter review before issuance.' },
      { title: 'GST and accounting treatment', description: 'Premium tax treatment depends on the policy nature. Confirm with your tax advisor.' },
    ],
    coverageGroups: [
      { title: 'Property insurance', description: 'Fire, burglary, stock, machinery and business interruption cover for shops, offices and warehouses.' },
      { title: 'Professional indemnity', description: 'Protects against claims of negligence or errors in professional services, subject to policy terms.' },
      { title: 'Public liability', description: 'Covers third-party injury or property damage arising from business premises or operations.' },
      { title: 'Cyber insurance', description: 'Covers eligible cyber incidents including data breach response and restoration costs.' },
      { title: 'Workers compensation', description: 'Provides statutory workmen compensation protection for eligible employees.' },
    ],
  },
};
