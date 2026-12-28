export type ResourceCategory =
  | 'Getting started'
  | 'Motor'
  | 'Health'
  | 'Life'
  | 'Travel'
  | 'Home & business'
  | 'Claims';

export interface GuideSection {
  heading: string;
  body: string[];
}

export interface ResourceArticle {
  id: string;
  title: string;
  category: ResourceCategory;
  summary: string;
  readMinutes: number;
  updated: string;
  featured?: boolean;
  sections: GuideSection[];
  relatedCalculatorId?: string;
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Getting started',
  'Motor',
  'Health',
  'Life',
  'Travel',
  'Home & business',
  'Claims',
];

export const RESOURCE_ARTICLES: ResourceArticle[] = [
  {
    id: 'insurance-basics',
    title: 'Insurance basics: how cover actually works',
    category: 'Getting started',
    summary:
      'Premiums, sum insured, deductibles, exclusions and waiting periods explained without jargon — the foundation for every other guide.',
    readMinutes: 6,
    updated: 'December 2026',
    featured: true,
    sections: [
      {
        heading: 'The core idea',
        body: [
          'Insurance is a contract where an insurer agrees to pay a defined benefit or reimburse covered losses in exchange for a premium. You are pooling a small, certain cost (the premium) to protect yourself against a large, uncertain cost (a covered event).',
          'What matters is not just the headline premium but what is covered, how much the insurer will pay (sum insured or limit), what you must bear first (deductible or co-pay) and which situations are excluded.',
        ],
      },
      {
        heading: 'Five terms that decide most claims',
        body: [
          'Sum insured or IDV: the maximum the insurer will pay for a covered loss in the policy period. For vehicles this is the Insured Declared Value.',
          'Exclusions: events or losses the policy does not cover, such as wear and tear, driving without a valid licence, or undisclosed pre-existing conditions.',
          'Deductible and co-pay: the fixed amount or percentage of each claim you agree to bear before the insurer pays its share.',
          'Waiting period: a defined time after policy start during which specified conditions are not yet covered.',
          'Free-look period: a short window to review the policy documents and return the policy if the terms do not meet your needs, subject to insurer rules.',
        ],
      },
      {
        heading: 'How to compare plans fairly',
        body: [
          'Compare the same sum insured and similar features. Read the exclusions and waiting periods before comparing premiums. Remember that a cheaper plan with narrow coverage usually shifts more risk back to you.',
          'Any estimates on this website are indicative planning figures. Binding terms always come from the authorised insurer’s policy wording and schedule.',
        ],
      },
    ],
    relatedCalculatorId: 'term',
  },
  {
    id: 'choosing-car-cover',
    title: 'Third-party vs comprehensive car insurance: which do you need?',
    category: 'Motor',
    summary:
      'Third-party cover is the legal minimum. Comprehensive adds protection for your own car. Here is how to evaluate the difference and when add-ons make sense.',
    readMinutes: 7,
    updated: 'December 2026',
    featured: true,
    sections: [
      {
        heading: 'The legal minimum: third-party',
        body: [
          'Driving without at least a valid third-party policy is an offence under the Motor Vehicles Act. Third-party cover pays for injury, death or property damage your vehicle causes to other people — it does not pay for repairs to your own car.',
          'Third-party premium is tariff-based, so it is broadly similar across insurers. Service quality and claim support then become the main differentiators.',
        ],
      },
      {
        heading: 'What comprehensive cover adds',
        body: [
          'Comprehensive cover combines third-party liability with own-damage protection. Own damage covers your vehicle against accidents, fire, theft, natural calamities and other listed perils, up to the IDV.',
          'Most comprehensive policies also include a personal accident cover for the owner-driver, as required by regulation. Check the limit on your policy schedule.',
        ],
      },
      {
        heading: 'When add-ons earn their price',
        body: [
          'Zero Depreciation is most valuable for newer cars, where the cost of plastic, rubber and metal parts is high and standard depreciation can significantly reduce a claim payout. It is usually available only for a limited number of claims or years.',
          'Engine protection, Return to Invoice, roadside assistance, consumables cover, key replacement and NCB protection each solve a specific risk. Add only what matches your usage — and read the conditions, because every add-on has them.',
        ],
      },
      {
        heading: 'No Claim Bonus (NCB)',
        body: [
          'NCB is a discount on the own-damage premium for each claim-free year, rising up to 50% over five consecutive claim-free years. If you make a claim, your bonus can reset at renewal unless you have opted for NCB protection.',
          'NCB belongs to the policyholder and can be transferred when you change insurers or buy a new vehicle, provided you can show the renewal notice or bonus certificate.',
        ],
      },
    ],
    relatedCalculatorId: 'car-premium',
  },
  {
    id: 'bike-insurance-guide',
    title: 'Bike insurance: choosing cover for two-wheelers',
    category: 'Motor',
    summary:
      'What two-wheeler policies cover, how premium is calculated, and the add-ons worth considering for new bikes, commuters and electric scooters.',
    readMinutes: 5,
    updated: 'December 2026',
    sections: [
      {
        heading: 'Cover options',
        body: [
          'A third-party-only bike policy meets the legal requirement and is the cheapest option. A comprehensive policy adds own-damage protection for accidents, theft, fire and natural calamities.',
          'New two-wheelers are often sold with multi-year third-party or comprehensive policies, depending on the insurer and registration rules. The premium for the bundled term is usually collected upfront.',
        ],
      },
      {
        heading: 'IDV and premium factors',
        body: [
          'IDV is the maximum the insurer will pay if the bike is stolen or a total loss. It is based on the manufacturer’s listed price after a depreciation percentage that depends on the vehicle’s age.',
          'Premium also depends on engine capacity, vehicle age, registration location, previous claim history and optional add-ons. A lapsed policy often requires inspection before own-damage cover can restart.',
        ],
      },
      {
        heading: 'Useful add-ons',
        body: [
          'Zero Depreciation: helpful for newer two-wheelers because plastic parts depreciate quickly under standard terms.',
          'Roadside Assistance: towing, jump-start or flat-tyre support, depending on the plan.',
          'Return to Invoice: bridges the gap between IDV and invoice value for theft or total loss, usually limited to newer vehicles.',
        ],
      },
    ],
  },
  {
    id: 'health-insurance-waiting-periods',
    title: 'Waiting periods, PED and portability in health insurance',
    category: 'Health',
    summary:
      'Understand the waiting periods that delay cover, why disclosing pre-existing diseases matters, and how portability protects your accrued credits.',
    readMinutes: 8,
    updated: 'December 2026',
    featured: true,
    sections: [
      {
        heading: 'Why waiting periods exist',
        body: [
          'A waiting period is a fixed time after the policy begins during which certain conditions are not payable. It keeps premiums affordable by discouraging people from buying cover only after a diagnosis.',
          'Common categories are the initial waiting period (typically 30 days for most illnesses, except accidental hospitalisation), specified-disease waiting periods (commonly 1–2 years) and pre-existing disease waiting periods (commonly 2–4 years). Exact terms depend on the plan.',
        ],
      },
      {
        heading: 'Pre-existing diseases (PED)',
        body: [
          'A PED is any condition diagnosed, or for which medical advice or treatment was received, within the look-back period before the policy started — commonly 36 months, or as defined by the policy.',
          'Disclose PEDs accurately in the proposal form. Non-disclosure gives the insurer grounds to reject or contest a claim, and it is the most common reason for claim disputes in health insurance.',
        ],
      },
      {
        heading: 'Portability',
        body: [
          'Portability lets you move to another insurer at renewal while carrying forward accrued waiting-period credits and, where applicable, no-claim benefits. Apply well before the renewal date — insurers typically ask for a 30–45 day window.',
          'If you are switching plans or increasing the sum insured, the additional cover may carry fresh waiting periods. Ask the new insurer in writing.',
        ],
      },
      {
        heading: 'Individual vs family floater',
        body: [
          'An individual plan covers one person with their own sum insured. A family floater shares one sum insured across listed family members, which is usually cost-efficient for young families but can be exhausted by one large claim.',
          'A super top-up above a deductible can restore cover affordably if you want protection beyond a base policy.',
        ],
      },
    ],
  },
  {
    id: 'term-life-insurance',
    title: 'How much term life cover do you need?',
    category: 'Life',
    summary:
      'A simple needs-based approach to choosing cover: income replacement, liabilities, future goals and existing assets.',
    readMinutes: 6,
    updated: 'December 2026',
    sections: [
      {
        heading: 'Start with what your family would need',
        body: [
          'A useful starting point is 10–15 times annual income, adjusted for actual needs. Add outstanding loans and future goals such as education or a home purchase, then subtract existing savings, investments and existing life cover.',
          'The result is a rough cover estimate. The right answer depends on your family structure, obligations and the lifestyle you want to protect.',
        ],
      },
      {
        heading: 'Why pure term plans are usually the best fit',
        body: [
          'Term insurance pays a defined sum to the nominee if the insured dies during the policy term. Because it is pure protection, it offers large cover at a relatively low premium. There is usually no maturity payout if you survive the term.',
          'Premium depends mainly on age at entry, cover amount, policy term, gender, tobacco use, occupation and health. Starting earlier generally means lower premiums.',
        ],
      },
      {
        heading: 'Common reasons claims get complicated',
        body: [
          'Non-disclosure of smoking, occupation or medical history is the main avoidable cause of disputes. Answer every question accurately and keep your nominee details updated.',
          'Choose the policy term to cover your earning years and any liabilities. Check the insurer’s claim settlement record from official regulatory disclosures rather than advertisements.',
        ],
      },
    ],
    relatedCalculatorId: 'term',
  },
  {
    id: 'travel-insurance-explained',
    title: 'Travel insurance: what it covers and what it does not',
    category: 'Travel',
    summary:
      'Medical emergencies, trip cancellation, baggage delays and exclusions — a practical checklist before you travel.',
    readMinutes: 5,
    updated: 'December 2026',
    sections: [
      {
        heading: 'Core benefits',
        body: [
          'International travel insurance typically covers emergency medical treatment abroad, emergency evacuation and repatriation, dental pain relief, trip cancellation or interruption for covered reasons, baggage loss or delay, and assistance for lost passports.',
          'Domestic travel plans usually have smaller medical and baggage limits tailored to trips within the country.',
        ],
      },
      {
        heading: 'Common exclusions',
        body: [
          'Typical exclusions include pre-existing conditions (unless declared and covered), self-inflicted injury, war or nuclear risk, adventure sports not explicitly covered, and travel against a doctor’s advice.',
          'Trip cancellation is payable only for listed reasons such as serious illness of the traveller or a close relative, or natural disasters — not because you changed your mind.',
        ],
      },
      {
        heading: 'Practical tips',
        body: [
          'Buy the policy before you travel and before any known event that could trigger a claim. Carry the policy number and the insurer’s 24×7 assistance number.',
          'For Schengen visa applications, confirm the plan meets the minimum medical cover required by the visa authority. Read how claims are reimbursed after you return home.',
        ],
      },
    ],
  },
  {
    id: 'home-insurance-guide',
    title: 'Home insurance: building, contents and burglary cover',
    category: 'Home & business',
    summary:
      'How to value your home and belongings, what disasters are covered, and why underinsurance can reduce a claim payout.',
    readMinutes: 6,
    updated: 'December 2026',
    sections: [
      {
        heading: 'Two separate protections',
        body: [
          'Building cover protects the structure — walls, roof, flooring and built-in fittings — on a reconstruction-cost basis. Do not include land value.',
          'Contents cover protects furniture, electronics, appliances, clothing and other household items. Household contents are commonly insured on a replacement-value basis, subject to the policy’s limits.',
        ],
      },
      {
        heading: 'Perils usually covered',
        body: [
          'Fire, lightning, explosion and implosion are standard. Many plans add flood, storm, cyclone, earthquake, landslide and burglary; others offer them as add-ons. Check your policy wording for the exact list and any sub-limits.',
          'Burglary cover typically requires evidence of forcible entry, such as an FIR, and valuables may need separate valuation.',
        ],
      },
      {
        heading: 'Avoid underinsurance',
        body: [
          'If the sum insured is lower than the actual replacement value, an insurer may apply average (proportionate deduction) to a partial loss. Review limits every few years as replacement costs rise.',
          'Keep photos, purchase invoices and a simple inventory of valuables. They make claims simpler to substantiate.',
        ],
      },
    ],
  },
  {
    id: 'business-insurance-essentials',
    title: 'Business insurance essentials for small businesses',
    category: 'Home & business',
    summary:
      'Property, public liability, professional indemnity, cyber and employee cover — which risks matter for a growing business.',
    readMinutes: 7,
    updated: 'December 2026',
    sections: [
      {
        heading: 'Start with risk mapping',
        body: [
          'List what could disrupt your business: fire or flood at premises, stock theft, third-party injury at your location, a client claiming professional negligence, a data breach, or an employee being injured on the job.',
          'Each risk maps to one or more covers. Most small businesses start with property and liability cover and add specialist covers as revenues and obligations grow.',
        ],
      },
      {
        heading: 'Core covers',
        body: [
          'Property and business interruption: covers damage to premises, stock, equipment and the income lost while operations are disrupted.',
          'Public liability: protects against claims by third parties for injury or property damage caused by your business activities.',
          'Professional indemnity: protects professionals and service firms against claims of negligence or error in advice or services.',
        ],
      },
      {
        heading: 'Specialist covers',
        body: [
          'Cyber insurance: covers costs such as forensic investigation, data restoration, notification expenses and third-party liability after a cyber incident or data breach.',
          'Workers compensation / employees’ compensation: covers statutory obligations if an employee is injured at work; group health or personal accident policies can sit alongside it.',
          'Underwriting for commercial risks usually involves a survey or additional information, so quotations are indicative until the insurer accepts the risk.',
        ],
      },
    ],
  },
  {
    id: 'how-claims-work',
    title: 'How insurance claims work: a step-by-step guide',
    category: 'Claims',
    summary:
      'From intimation to settlement: the documents, timelines and people involved — and what to do if a claim is delayed or rejected.',
    readMinutes: 7,
    updated: 'December 2026',
    featured: true,
    sections: [
      {
        heading: 'Step 1: Intimate the insurer quickly',
        body: [
          'Inform the insurer or intermediary as soon as reasonably possible. For motor accidents, an FIR or police intimation may be required. For hospitalisation, cashless requests need pre-authorisation before planned treatment, or shortly after emergency admission.',
          'Note down the claim reference number and the name of the person you spoke to.',
        ],
      },
      {
        heading: 'Step 2: Submit documents',
        body: [
          'Typical documents include the claim form, policy details, identity proof and incident-specific papers such as the discharge summary, bills, repair estimate, surveyor report, FIR or travel invoices. Send copies, keep originals and never hand over documents to unauthorised agents.',
        ],
      },
      {
        heading: 'Step 3: Assessment and decision',
        body: [
          'The insurer may appoint a surveyor, request hospital records or ask for clarification. In health claims, the claims team verifies whether treatment was medically necessary and covered under the policy terms, waiting periods and sub-limits.',
          'Once assessed, the insurer approves, approves with deductions, or rejects the claim. A rejection should cite policy reasons.',
        ],
      },
      {
        heading: 'Step 4: Settlement and escalation',
        body: [
          'If a claim is delayed or rejected, first raise it with the insurer’s grievance redressal officer. If unresolved, you can approach IRDAI’s Bima Bharosa portal or the Insurance Ombudsman. See our Grievance Redressal page for the escalation path.',
        ],
      },
    ],
    relatedCalculatorId: 'health-cover',
  },
  {
    id: 'nomination-guide',
    title: 'Why nomination matters in every policy',
    category: 'Getting started',
    summary:
      'A nominee ensures claim proceeds reach the right person. Understand nomination, assignment and how to keep records current.',
    readMinutes: 4,
    updated: 'December 2026',
    sections: [
      {
        heading: 'What a nominee does',
        body: [
          'A nominee is the person authorised to receive policy benefits in the event of the policyholder’s death. For life insurance, the nominee receives the death benefit; for general insurance, a nominee helps claim the refund or insured amount.',
          'For minor nominees, an appointee can be named to receive the money on their behalf.',
        ],
      },
      {
        heading: 'Keep it updated',
        body: [
          'Update your nominee after marriage, divorce, the birth of a child or the loss of a family member. The nomination registered with the insurer is what counts at claim time — not a will or a verbal understanding.',
          'Check the nomination details in your policy schedule and contact the insurer to make changes; most insurers allow online endorsement.',
        ],
      },
    ],
  },
];

export const POPULAR_TOPICS: { label: string; description: string; href: string }[] = [
  { label: 'Third-party vs comprehensive', description: 'Motor cover comparison', href: '#/insurance/car' },
  { label: 'Health waiting periods', description: 'What delays coverage', href: '#/resources?guide=health-insurance-waiting-periods' },
  { label: 'Term cover calculator', description: 'Estimate life cover needs', href: '#/insurance/life' },
  { label: 'Insurance glossary', description: 'Plain-language definitions', href: '#/resources/glossary' },
  { label: 'Claims checklist', description: 'Documents and escalation', href: '#/claims' },
  { label: 'Premium calculators', description: '14 planning tools', href: '#/calculators' },
];
