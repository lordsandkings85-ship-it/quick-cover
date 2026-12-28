import { ProductTabId } from './insuranceData';

export type ProductSlug =
  | 'motor'
  | 'car'
  | 'bike'
  | 'health'
  | 'life'
  | 'travel'
  | 'home'
  | 'business';

export interface ProductComparisonTier {
  name: string;
  tagline: string;
  highlights: string[];
  recommended?: boolean;
}

export interface ProductDetailSpec {
  slug: ProductSlug;
  quoteTab: ProductTabId;
  categoryLabel: string;
  title: string;
  eyebrow: string;
  heroSummary: string;
  explanation: string;
  whoNeedsIt: string[];
  coverages: string[];
  exclusions: string[];
  eligibility: string[];
  addons: string[];
  taxNote: string;
  plans: string[];
  comparisonTiers: ProductComparisonTier[];
  faqs: { q: string; a: string }[];
  wordingSummary: string;
}

export const PRODUCT_DETAILS: Record<ProductSlug, ProductDetailSpec> = {
  motor: {
    slug: 'motor',
    quoteTab: 'car',
    categoryLabel: 'Motor Insurance',
    title: 'Complete motor protection for every road journey',
    eyebrow: 'MOTOR PROTECTION SUITE',
    heroSummary:
      'Compare third-party liability, standalone own damage, comprehensive, and commercial motor coverage options with plain-English wording.',
    explanation:
      'Motor insurance protects vehicle owners against legally mandated third-party injury/property liability as well as accidental damage, theft, fire, and natural calamities affecting their own vehicle.',
    whoNeedsIt: [
      'Private car owners seeking statutory compliance or full collision protection',
      'Two-wheeler riders looking for instant digital renewal and roadside cover',
      'Fleet operators and commercial vehicle owners managing goods or passenger transit',
    ],
    coverages: [
      'Mandatory Third-Party Bodily Injury & Property Damage Liability',
      'Own Damage from accidents, collision, fire, or explosion',
      'Theft and total loss up to Insured Declared Value (IDV)',
      'Natural calamities (flood, cyclone, earthquake, landslide)',
      'Man-made events (riots, strikes, vandalism)',
      'Personal Accident cover for owner-driver (as opted)',
    ],
    exclusions: [
      'Normal wear and tear, ageing, and mechanical/electrical breakdown',
      'Driving without a valid driving licence or under the influence of intoxicants',
      'Consequential damage (e.g., continuing to drive a water-logged engine)',
      'Use of private vehicles for unlawful hire, reward, or racing',
    ],
    eligibility: [
      'Valid Indian registration certificate (RC) or new-vehicle invoice',
      'Previous policy details & NCB history (for renewals/transfers)',
      'Self-inspection photos may be required for break-in (expired) policies',
    ],
    addons: [
      'Zero Depreciation',
      'Roadside Assistance (24x7)',
      'Engine Protection',
      'Return to Invoice (RTI)',
      'Consumables Cover',
      'Key Replacement',
      'NCB Protection',
    ],
    taxNote: 'Motor insurance quotes in India typically attract applicable GST as notified by law. Final binding rates and taxes come only from authorized insurers.',
    plans: ['Car Insurance', 'Bike Insurance', 'Third-Party Motor', 'Comprehensive Motor', 'Standalone Own Damage', 'Commercial Vehicle'],
    comparisonTiers: [
      {
        name: 'Third-Party Only',
        tagline: 'Statutory minimum liability cover',
        highlights: ['Covers third-party injury & property damage', 'No own-damage vehicle cover', 'Regulated liability protection'],
      },
      {
        name: 'Comprehensive',
        tagline: 'Balanced liability + own-damage cover',
        highlights: ['Third-party + accidental/theft cover', 'IDV-based total loss protection', 'Optional add-on eligibility'],
        recommended: true,
      },
      {
        name: 'Comprehensive + Add-Ons',
        tagline: 'Maximum repair & peace-of-mind protection',
        highlights: ['Zero Depreciation & Consumables', 'Engine Protection & RTI eligible', '24x7 Roadside Assistance'],
      },
    ],
    faqs: [
      { q: 'What is Insured Declared Value (IDV)?', a: 'IDV is the maximum amount payable if your vehicle is stolen or suffers a constructive total loss, generally linked to ex-showroom price minus age-based depreciation.' },
      { q: 'Are online quotes shown here binding insurer offers?', a: 'No. In development mode, calculations are indicative estimates. Binding premiums and issuance require authorized insurer API integration.' },
      { q: 'Can I buy Standalone Own Damage?', a: 'Yes, if you already hold an active third-party motor policy covering the required statutory term.' },
    ],
    wordingSummary: 'Standard motor policy wordings distinguish Section I (Own Damage), Section II (Third-Party Liability), and Section III (Owner-Driver Personal Accident). Always inspect the authorized insurer CIS/wording prior to purchase.',
  },
  car: {
    slug: 'car',
    quoteTab: 'car',
    categoryLabel: 'Car Insurance',
    title: 'Car insurance built for clarity on every claim',
    eyebrow: 'PRIVATE FOUR-WHEELER',
    heroSummary:
      'Protect hatchbacks, sedans, SUVs, and EVs with transparent IDV explanations, NCB transfer tracking, and optional Zero Depreciation add-ons.',
    explanation:
      'Private car insurance combines statutory third-party coverage with optional own-damage protection so repair bills from accidents, flooding, or theft do not disrupt your finances.',
    whoNeedsIt: [
      'New car buyers wanting long-term TP + OD bundle options',
      'Daily commuters seeking cashless network garage repairs',
      'EV and low-mileage drivers exploring usage-based covers',
    ],
    coverages: [
      'Third-party injury and property damage liability',
      'Accidental collision and external damage',
      'Fire, lightning, flood, storm, and earthquake',
      'Vehicle theft and total loss up to declared IDV',
      'Optional EV battery and charger protection via add-ons',
    ],
    exclusions: [
      'Driving without valid licence or under intoxication',
      'Routine servicing, tyres/tubes unless damaged in an accident',
      'Gradual rust, wear and tear, or unapproved modifications',
    ],
    eligibility: [
      'Indian registered private car (including BH series) or brand-new invoice',
      'Owner KYC / CKYC documentation as required by insurer',
      'Previous insurer NCB declaration for discount continuity',
    ],
    addons: ['Zero Depreciation', 'Engine & Gearbox Cover', 'Return to Invoice', 'Consumables Cover', 'Key & Lock Replacement', 'Roadside Assistance', 'NCB Protection'],
    taxNote: 'Applicable GST rules apply to car insurance premiums. Verify final breakup on the authorized insurer proposal schedule.',
    plans: ['Comprehensive Car', 'Pay as You Drive', 'Zero Dep Car', 'Third-Party Car', 'Standalone Own Damage', 'EV Car Cover'],
    comparisonTiers: [
      { name: 'Third-Party Car', tagline: 'Legal compliance only', highlights: ['Mandatory third-party liability', 'Zero own-damage payout', 'Quick digital certificate'] },
      { name: 'Standard Comprehensive', tagline: 'Essential daily car cover', highlights: ['TP + Own Damage + Theft', 'Cashless garage access', 'NCB continuity'], recommended: true },
      { name: 'Zero Dep Shield', tagline: 'Minimal out-of-pocket repairs', highlights: ['Waives parts depreciation', 'Eligible for Engine & RTI', '24x7 towing assistance'] },
    ],
    faqs: [
      { q: 'Does Zero Depreciation waive compulsory deductibles?', a: 'No. Standard compulsory deductibles set under motor terms still apply during claims.' },
      { q: 'How does NCB affect my own-damage premium?', a: 'Every claim-free year builds a No Claim Bonus discount on the own-damage component only (not third-party liability).' },
    ],
    wordingSummary: 'Key car policy schedule fields: Registration No., Engine/Chassis No., IDV, NCB %, Deductible, Add-On endorsements, and Geographic Area (India).',
  },
  bike: {
    slug: 'bike',
    quoteTab: 'bike',
    categoryLabel: 'Bike Insurance',
    title: 'Fast, straightforward two-wheeler coverage',
    eyebrow: 'TWO-WHEELER PROTECTION',
    heroSummary:
      'Keep scooters, commuter bikes, and superbikes protected against third-party liability, theft, and accident damage with simple renewals.',
    explanation:
      'Two-wheeler insurance protects riders legally and financially from third-party claims, accidental repairs, and theft of motorcycles or scooters.',
    whoNeedsIt: [
      'Everyday scooter and motorcycle commuters',
      'New two-wheeler buyers requiring 5-year statutory TP cover',
      'Owners of high-value bikes seeking Zero Dep & RSA add-ons',
    ],
    coverages: [
      'Mandatory Third-Party liability cover',
      'Accidental own-damage repair coverage',
      'Theft and total loss protection up to IDV',
      'Natural calamities and man-made hazards',
    ],
    exclusions: [
      'Riding without valid licence or helmet-related statutory violations per insurer terms',
      'Normal wear and tear or unapproved electrical accessories',
      'Racing, speed testing, or commercial delivery on private cover',
    ],
    eligibility: [
      'Private motorcycle, scooter, or electric two-wheeler with valid RC',
      'Active inspection approval if policy has lapsed',
    ],
    addons: ['Zero Depreciation', 'Roadside Assistance', 'Return to Invoice', 'Personal Accident Cover'],
    taxNote: 'Applicable GST applies per current regulatory notifications. Indicative tool values are estimates only.',
    plans: ['Comprehensive Bike', 'Third-Party Bike', 'Standalone OD Bike', 'Electric Scooter Cover', 'Multi-Year Renewal'],
    comparisonTiers: [
      { name: 'Third-Party Bike', tagline: 'Legal road compliance', highlights: ['Statutory liability cover', 'Fast renewal workflow', 'No own-damage cover'] },
      { name: 'Comprehensive Bike', tagline: 'Everyday theft + crash cover', highlights: ['TP + Own Damage + Theft', 'Cashless workshop network', 'NCB discount eligible'], recommended: true },
      { name: 'Comprehensive + Zero Dep', tagline: 'Best for new bikes & EVs', highlights: ['Full parts value without depreciation', 'Optional RSA & RTI', 'Lower claim surprise'] },
    ],
    faqs: [
      { q: 'What happens if my bike policy has expired?', a: 'You may be required to complete a quick digital self-inspection before own-damage coverage reactivates.' },
      { q: 'Can I renew for multiple years?', a: 'Multi-year third-party and package options are subject to authorized insurer product availability.' },
    ],
    wordingSummary: 'Confirm cubic capacity (CC) or kW rating for EVs, IDV, voluntary/compulsory deductible, and NCB % before submitting any proposal.',
  },
  health: {
    slug: 'health',
    quoteTab: 'health',
    categoryLabel: 'Health Insurance',
    title: 'Hospitalization cover explained in plain language',
    eyebrow: 'HEALTH & MEDICAL',
    heroSummary:
      'Explore individual, family floater, senior citizen, critical illness, and super top-up options with clear waiting-period and room-rent transparency.',
    explanation:
      'Health insurance helps pay eligible inpatient hospitalization, daycare procedures, and pre/post-hospitalization medical expenses so emergencies do not drain household savings.',
    whoNeedsIt: [
      'Individuals building independent protection beyond employer cover',
      'Families seeking shared Family Floater sum insured',
      'Parents and senior citizens needing specialized medical coverage',
      'Employees wanting affordable Super Top-Up protection above corporate limits',
    ],
    coverages: [
      'Inpatient hospitalization and ICU charges',
      'Pre- and post-hospitalization expenses (per plan window)',
      'Listed daycare procedures without 24-hour stay',
      'Room eligibility and ambulance cover (plan-specific)',
      'Restoration / refill benefits where included',
      'Cashless network hospital access subject to insurer approval',
    ],
    exclusions: [
      'Pre-existing diseases during applicable waiting period',
      'Initial 30-day waiting period (except accidental hospitalization)',
      'Cosmetic or non-medically necessary treatments',
      'Self-inflicted injury or undisclosed prior medical conditions',
    ],
    eligibility: [
      'Age band and member relationships per insurer underwriting rules',
      'Accurate health and lifestyle disclosure in proposal form',
      'Pre-policy medical screening where required by age/sum insured',
    ],
    addons: ['Consumables Cover', 'Critical Illness Rider', 'OPD Cover', 'Maternity Cover (subject to waiting period)', 'Annual Health Check-up'],
    taxNote: 'Tax deductions (e.g., Section 80D) and GST treatment depend on prevailing tax laws and plan eligibility. Verify with your tax advisor and insurer schedule.',
    plans: ['Individual Health', 'Family Floater', 'Senior Citizen Health', 'Critical Illness', 'Personal Accident', 'Top-Up & Super Top-Up', 'Group Health'],
    comparisonTiers: [
      { name: 'Base Individual / Floater', tagline: 'Core hospitalization cover', highlights: ['Cashless network hospitals', 'Pre & post hospitalization', 'Daycare coverage'] },
      { name: 'Comprehensive Wallet', tagline: 'No room-rent surprises', highlights: ['No room-rent capping', 'Restoration benefit', 'Cumulative bonus eligible'], recommended: true },
      { name: 'Super Top-Up', tagline: 'High cover above a deductible', highlights: ['Cost-effective high sum insured', 'Pairs with employer policies', 'Flexible deductible options'] },
    ],
    faqs: [
      { q: 'What is a waiting period?', a: 'A period during which specific illnesses or pre-existing conditions are not payable. Existing waiting-period credits may transfer on eligible portability.' },
      { q: 'Why does room-rent capping matter?', a: 'If you choose a room costlier than your plan limit, proportionate deductions can reduce payouts on related surgeon and nursing charges.' },
    ],
    wordingSummary: 'Always verify Sum Insured, Room Rent limit, Co-pay %, Sub-limits, PED waiting period, and listed non-payable consumables inside the insurer CIS document.',
  },
  life: {
    slug: 'life',
    quoteTab: 'life',
    categoryLabel: 'Life Insurance',
    title: 'Long-term financial security for the people you love',
    eyebrow: 'TERM & PROTECTION',
    heroSummary:
      'Understand term life, whole life, endowment, ULIP, child, and retirement protection options with clear nominee and rider explanations.',
    explanation:
      'Life insurance provides a financial safety net (death benefit) to your chosen nominees during the policy term, helping replace income and protect household liabilities.',
    whoNeedsIt: [
      'Primary breadwinners supporting spouses, children, or parents',
      'Homeowners carrying long-term mortgages or education loans',
      'Planners exploring disciplined savings, child education, or retirement income',
    ],
    coverages: [
      'Level or increasing life cover (sum assured)',
      'Death benefit payable to registered nominee',
      'Optional maturity benefit (endowment / savings plans)',
      'Tax benefit eligibility subject to prevailing law',
    ],
    exclusions: [
      'Non-disclosure or misrepresentation of health, smoking, or occupation facts',
      'Standard suicide exclusion clause during initial policy period per regulations',
      'Specific rider exclusions detailed in insurer policy contract',
    ],
    eligibility: [
      'Minimum/maximum entry age and income multiples set by life insurer',
      'Medical underwriting and tobacco/lifestyle declaration',
      'Valid nominee assignment with KYC records',
    ],
    addons: ['Accidental Death Benefit Rider', 'Critical Illness Rider', 'Waiver of Premium Rider', 'Permanent Disability Rider'],
    taxNote: 'Life insurance tax exemptions and deductions depend on current Income Tax Act provisions, premium-to-cover ratios, and chosen tax regime.',
    plans: ['Term Life', 'Whole Life', 'Endowment Plans', 'ULIP', 'Child Insurance', 'Retirement & Pension Plans'],
    comparisonTiers: [
      { name: 'Pure Term Life', tagline: 'High cover at lowest annual cost', highlights: ['Maximum income replacement', 'Flexible policy & pay terms', 'No market-linked fees'], recommended: true },
      { name: 'Term + Riders', tagline: 'Broader disability & illness cover', highlights: ['Critical illness lump sum', 'Waiver of future premiums', 'Accidental benefit option'] },
      { name: 'Savings / Pension', tagline: 'Protection with structured corpus', highlights: ['Maturity or annuity options', 'Goal-based long-term horizon', 'Review IRR & charges carefully'] },
    ],
    faqs: [
      { q: 'How much term life cover do I need?', a: 'Use our Term Cover Calculator to estimate coverage based on annual income, liabilities, future family goals, and existing liquid savings.' },
      { q: 'What is a Free-Look Period?', a: 'After receiving your policy document, regulations provide a review window to inspect terms and cancel if unsatisfied, subject to prescribed deductions.' },
    ],
    wordingSummary: 'Review Policy Term vs Premium Payment Term, Rider definitions, Suicide/Contestability clauses, and exact Nominee/Appointee details before signing.',
  },
  travel: {
    slug: 'travel',
    quoteTab: 'travel',
    categoryLabel: 'Travel Insurance',
    title: 'Travel smarter across India and worldwide',
    eyebrow: 'DOMESTIC & INTERNATIONAL',
    heroSummary:
      'Protect trips against overseas medical emergencies, baggage loss, trip cancellations, flight delays, and passport loss.',
    explanation:
      'Travel insurance safeguards travelers from unexpected medical bills and journey disruptions abroad or domestically where regular health cover may not apply.',
    whoNeedsIt: [
      'International tourists (including mandatory Schengen visa requirements)',
      'Students enrolling in universities abroad',
      'Frequent flyers, families, and senior travelers',
    ],
    coverages: [
      'Overseas emergency medical & hospitalization expenses',
      'Trip cancellation, curtailment, and missed connections',
      'Checked-in baggage loss or delay reimbursement',
      'Loss of passport & emergency travel documents',
      'Personal liability & medical evacuation (plan-specific)',
    ],
    exclusions: [
      'Travelling against official medical or government advisories',
      'High-risk adventure sports unless explicitly added',
      'Unattended baggage or undocumented valuables',
      'Undisclosed pre-existing medical conditions',
    ],
    eligibility: [
      'Departure from India with valid travel dates prior to policy start',
      'Destination region classification (Worldwide / Schengen / Asia / Domestic)',
    ],
    addons: ['Adventure Sports Cover', 'Home Burglary While Away', 'Study Interruption (Student)', 'PED Emergency Extension'],
    taxNote: 'Verify final tax breakup and forex sum-insured conversion terms in the authorized insurer proposal.',
    plans: ['Domestic Travel', 'International Travel', 'Student Travel', 'Senior Citizen Travel', 'Family Travel'],
    comparisonTiers: [
      { name: 'Domestic Essential', tagline: 'For flights & rail inside India', highlights: ['Trip delay & cancellation', 'Emergency accident cover', 'Baggage loss protection'] },
      { name: 'International Standard', tagline: 'Schengen & global travel ready', highlights: ['Emergency medical up to $250K+', 'Passport & baggage cover', 'Visa-compliant letter'], recommended: true },
      { name: 'Student / Global Max', tagline: 'Multi-month university stays', highlights: ['High medical limits', 'Sponsor protection options', 'Compassionate visit cover'] },
    ],
    faqs: [
      { q: 'Can I buy travel insurance after departing India?', a: 'Most insurers require policy purchase prior to departure from India. Always check insurer terms before travel.' },
      { q: 'Does it satisfy Schengen visa norms?', a: 'Eligible Schengen plans meet minimum EUR 30,000 emergency medical requirements—confirm on the insurer certificate.' },
    ],
    wordingSummary: 'Confirm exact travel dates (IST), destination exclusions, deductible per claim, emergency assistance hotline, and currency limits.',
  },
  home: {
    slug: 'home',
    quoteTab: 'home',
    categoryLabel: 'Home Insurance',
    title: 'Protect your home structure and everything inside it',
    eyebrow: 'PROPERTY & CONTENTS',
    heroSummary:
      'Safeguard owned homes and rented apartments against fire, floods, storms, earthquake, and burglary with flexible building and contents cover.',
    explanation:
      'Home insurance covers the cost to repair or rebuild your home structure and replace damaged household contents after insured perils.',
    whoNeedsIt: [
      'Homeowners protecting structural reconstruction value',
      'Tenants insuring electronics, furniture, appliances, and valuables',
      'Landlords protecting rental property assets',
    ],
    coverages: [
      'Building / Structure reconstruction against fire & natural calamities',
      'Household contents (furniture, electronics, appliances)',
      'Burglary and theft coverage where opted',
      'Alternate accommodation rent after severe insured damage',
    ],
    exclusions: [
      'Gradual seepage, wear and tear, or termite damage',
      'Unoccupied homes left vacant beyond insurer thresholds without notice',
      'Willful damage, war, or nuclear perils',
    ],
    eligibility: [
      'Residential apartment or independent house within India',
      'Sum insured aligned to construction cost (not land value) and itemized contents',
    ],
    addons: ['Jewellery & Valuables Cover', 'Portable Electronics', 'Earthquake & Terrorism Extension', 'Loss of Rent'],
    taxNote: 'Applicable taxes vary by product configuration. Final binding terms come from authorized insurers.',
    plans: ['Home Building Cover', 'Home Contents (Tenants)', 'Fire & Allied Perils', 'Burglary Insurance'],
    comparisonTiers: [
      { name: 'Contents Only (Tenants)', tagline: 'For rented apartments', highlights: ['Furniture & electronics cover', 'Burglary option available', 'Low annual outlay'] },
      { name: 'Building + Contents', tagline: 'Complete owner protection', highlights: ['Structure reconstruction cover', 'Fire, flood & storm perils', 'Contents bundled'], recommended: true },
      { name: 'Bharat Griha Raksha+', tagline: 'Standardized long-term cover', highlights: ['Up to 10-year policy options', 'Underinsurance waiver eligible', 'Optional valuables rider'] },
    ],
    faqs: [
      { q: 'Should I insure market value or reconstruction cost?', a: 'Insure the cost to rebuild the structure (built-up area × construction rate), excluding the land price.' },
    ],
    wordingSummary: 'Review underinsurance clauses, sum insured basis (Reinstatement vs Market Value), occupancy declaration, and burglary forcible-entry proof requirements.',
  },
  business: {
    slug: 'business',
    quoteTab: 'business',
    categoryLabel: 'Business Insurance',
    title: 'Commercial protection built for growing Indian enterprises',
    eyebrow: 'SME & COMMERCIAL',
    heroSummary:
      'Safeguard shops, offices, warehouses, cargo, employees, and professional liabilities with structured commercial policies.',
    explanation:
      'Business insurance transfers operational risks—from property fire and transit cargo loss to cyber incidents and third-party liability—away from company working capital.',
    whoNeedsIt: [
      'Retail shops, offices, restaurants, and clinics',
      'Manufacturers, exporters, and logistics companies',
      'Startups, IT firms, and directors needing liability or cyber cover',
    ],
    coverages: [
      'Commercial property, shop, and office assets',
      'Marine cargo and goods-in-transit cover',
      'Workmen compensation & employee group health',
      'Public liability, product liability & professional indemnity',
      'Cyber breach and data restoration options',
    ],
    exclusions: [
      'Intentional fraud, fines/penalties, and contractual penalties',
      'Unreported hazardous storage or occupancy changes',
      'Standard war/nuclear exclusions and deductible thresholds',
    ],
    eligibility: [
      'Registered Indian business entity (GST/PAN/Udyam as applicable)',
      'Risk inspection report for high sum-insured commercial premises',
    ],
    addons: ['Business Interruption', 'Fidelity Guarantee', 'Electronic Equipment Cover', 'Directors & Officers (D&O)'],
    taxNote: 'Commercial insurance premiums may qualify for ITC/GST accounting subject to GST law and policy nature. Confirm with your chartered accountant.',
    plans: ['Shop Insurance', 'Office Insurance', 'Marine Insurance', 'Professional Indemnity', 'Public Liability', 'Workmen Compensation', 'Cyber Insurance', 'Commercial Property'],
    comparisonTiers: [
      { name: 'Shop / Office Shield', tagline: 'Core SME property protection', highlights: ['Fire, burglary & stock cover', 'Signage & glass options', 'Fast proposal workflow'] },
      { name: 'Workforce & Transit', tagline: 'Operations + people cover', highlights: ['Group health & WC cover', 'Marine single/open transit', 'Liability protection'], recommended: true },
      { name: 'Enterprise Liability & Cyber', tagline: 'High-growth & tech firms', highlights: ['Professional Indemnity & D&O', 'Cyber breach response', 'Custom underwriting'] },
    ],
    faqs: [
      { q: 'Are commercial quotes finalized instantly?', a: 'Complex commercial risks (marine, D&O, cyber, large fire) require underwriter review and authorized insurer approval before binding.' },
    ],
    wordingSummary: 'Ensure occupancy description, stock declaration, transit voyage terms (ICC clauses), and retroactive dates (for claims-made liability) are accurate.',
  },
};

export const PRODUCT_SLUG_LIST: ProductSlug[] = [
  'motor',
  'car',
  'bike',
  'health',
  'life',
  'travel',
  'home',
  'business',
];
