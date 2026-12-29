export type GlossaryCategory = 'Motor' | 'Health' | 'Life' | 'Travel' | 'Home' | 'Business' | 'General';

export interface GlossaryTerm {
  term: string;
  category: GlossaryCategory;
  definition: string;
  example: string;
  related: string[];
}

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  'Motor',
  'Health',
  'Life',
  'Travel',
  'Home',
  'Business',
  'General',
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Add-on Cover',
    category: 'General',
    definition:
      'An optional paid extension to a base policy that widens protection, such as Zero Depreciation for vehicles or a critical illness rider for health plans.',
    example: 'Adding Zero Depreciation to a comprehensive car policy waives depreciation on eligible replaced parts.',
    related: ['Rider', 'Zero Depreciation Cover', 'Consumables Cover'],
  },
  {
    term: 'Cashless Facility',
    category: 'General',
    definition:
      'A settlement arrangement where the insurer pays approved treatment or repair costs directly to a network hospital or garage instead of reimbursing you later.',
    example: 'At a network hospital, you show your policy card and the insurer settles the approved bill directly.',
    related: ['Network Provider', 'Reimbursement Claim', 'Pre-authorisation'],
  },
  {
    term: 'Claim Settlement Ratio',
    category: 'General',
    definition:
      'The proportion of claims settled by an insurer out of the claims received during a period. It is one indicator among many and should be read with claim repudiation and complaint data.',
    example: 'If an insurer settles 950 of 1,000 claims in a year, its settlement ratio is 95%.',
    related: ['Repudiation', 'Claim', 'Grievance Redressal'],
  },
  {
    term: 'CKYC',
    category: 'General',
    definition:
      'Central KYC Registry — a one-time KYC system for financial products regulated in India. Insurers may ask for your CKYC identifier or complete KYC during proposal.',
    example: 'Your 14-digit CKYC number can be reused across insurers, banks and mutual funds.',
    related: ['Proposal Form', 'Nominee'],
  },
  {
    term: 'Deductible',
    category: 'General',
    definition:
      'A fixed amount or percentage of a claim that the policyholder bears before the insurer pays the rest. Common in super top-up health plans and some motor policies.',
    example: 'A ₹5 lakh health deductible means the top-up responds to eligible bills above ₹5 lakh.',
    related: ['Co-payment', 'Excess', 'Super Top-up'],
  },
  {
    term: 'Exclusion',
    category: 'General',
    definition:
      'A specific event, loss or condition that the policy does not cover. Exclusions are listed in the policy wording and are binding.',
    example: 'Driving without a valid licence is a common exclusion in motor insurance.',
    related: ['Waiting Period', 'Policy Wording', 'Repudiation'],
  },
  {
    term: 'Free-look Period',
    category: 'General',
    definition:
      'A short window after receiving the policy documents in which you can review the terms and return the policy for a refund of premium, subject to insurer rules.',
    example: 'If the terms do not match what you were told, you may cancel within the free-look period.',
    related: ['Policy Wording', 'Endorsement'],
  },
  {
    term: 'Grace Period',
    category: 'General',
    definition:
      'Additional time allowed after the renewal due date to pay the premium without losing continuous cover, as defined by the insurer and product regulations.',
    example: 'Paying a renewal premium within the grace period can keep accumulated benefits intact.',
    related: ['Renewal', 'Waiting Period'],
  },
  {
    term: 'Grievance Redressal',
    category: 'General',
    definition:
      'The formal process for resolving complaints against an insurer or intermediary, usually starting with the insurer’s grievance officer and escalating to IRDAI’s Bima Bharosa portal or the Insurance Ombudsman.',
    example: 'If a claim is rejected without clear reasons, you can escalate after the insurer’s grievance officer fails to resolve it.',
    related: ['Claim Settlement Ratio', 'Repudiation'],
  },
  {
    term: 'Endorsement',
    category: 'General',
    definition:
      'A written change to an existing policy during its term, such as updating an address, nominee, vehicle details or adding a cover.',
    example: 'Adding a new car to an existing policy requires an endorsement and possibly extra premium.',
    related: ['Nominee', 'Policy Wording', 'Free-look Period'],
  },
  {
    term: 'IDV (Insured Declared Value)',
    category: 'Motor',
    definition:
      'The agreed maximum value of an insured vehicle, based on its manufacturer-listed price less age-related depreciation. The insurer pays up to this amount for theft or a total loss.',
    example: 'A three-year-old car might have an IDV of ₹8 lakh; a theft claim is settled at that value, subject to policy terms.',
    related: ['Depreciation', 'Return to Invoice Cover', 'Total Loss'],
  },
  {
    term: 'Zero Depreciation Cover',
    category: 'Motor',
    definition:
      'An add-on that waives depreciation on eligible replaced plastic, rubber, glass and metal parts during a covered claim, subject to the number of claims and insurer terms.',
    example: 'If a bumper costing ₹12,000 is replaced, Zero Depreciation can reimburse its full value instead of a depreciated amount.',
    related: ['Add-on Cover', 'Depreciation', 'IDV (Insured Declared Value)'],
  },
  {
    term: 'No Claim Bonus (NCB)',
    category: 'Motor',
    definition:
      'A discount on the own-damage premium earned for each claim-free policy year, commonly rising up to 50% over five consecutive claim-free years.',
    example: 'With 50% NCB and an own-damage premium of ₹10,000, you pay ₹5,000 for the own-damage portion.',
    related: ['Own Damage Cover', 'NCB Protection', 'Renewal'],
  },
  {
    term: 'NCB Protection',
    category: 'Motor',
    definition:
      'An add-on that helps preserve your accrued No Claim Bonus after a claim, so the discount does not reset at renewal. Conditions and claim limits apply.',
    example: 'One minor claim in the policy year may not reduce your NCB if you purchased NCB Protection.',
    related: ['No Claim Bonus (NCB)', 'Add-on Cover'],
  },
  {
    term: 'Own Damage Cover',
    category: 'Motor',
    definition:
      'The part of motor insurance that covers loss or damage to your own vehicle from accidents, fire, theft and listed natural calamities.',
    example: 'An accident that damages your own car is paid under own-damage cover up to the IDV.',
    related: ['Third-Party Cover', 'IDV (Insured Declared Value)', 'No Claim Bonus (NCB)'],
  },
  {
    term: 'Third-Party Cover',
    category: 'Motor',
    definition:
      'The statutory minimum motor cover that pays for injury, death or property damage your vehicle causes to other people. It does not cover your own vehicle.',
    example: 'If your car hits another car, third-party cover pays for the other car’s damage, not yours.',
    related: ['Own Damage Cover', 'Policy Wording'],
  },
  {
    term: 'Return to Invoice Cover',
    category: 'Motor',
    definition:
      'An add-on that pays the difference between the IDV and the original invoice value (including eligible taxes and registration) in the event of theft or total loss.',
    example: 'If the IDV is ₹8 lakh and the invoice was ₹9.2 lakh, RTI can bridge the gap for eligible claims.',
    related: ['IDV (Insured Declared Value)', 'Add-on Cover', 'Total Loss'],
  },
  {
    term: 'Consumables Cover',
    category: 'Motor',
    definition:
      'An add-on that covers eligible non-replaceable items used during covered repairs, such as engine oil, coolant, nuts, bolts and filters.',
    example: 'Engine oil and coolant replaced after an accident are reimbursed under Consumables Cover, up to the sum insured.',
    related: ['Add-on Cover', 'Zero Depreciation Cover'],
  },
  {
    term: 'Excess',
    category: 'Motor',
    definition:
      'A mandatory amount the policyholder contributes toward an own-damage claim, as set by the policy terms or by the insurer for certain vehicle ages.',
    example: 'The insurer deducts the applicable excess plus depreciation from a covered repair bill.',
    related: ['Deductible', 'Depreciation', 'Own Damage Cover'],
  },
  {
    term: 'Total Loss',
    category: 'Motor',
    definition:
      'A state where a vehicle is damaged beyond economic repair or stolen; the claim is settled up to the IDV, subject to policy terms.',
    example: 'If repair costs exceed the IDV threshold, the insurer may treat the vehicle as a constructive total loss.',
    related: ['IDV (Insured Declared Value)', 'Return to Invoice Cover'],
  },
  {
    term: 'Renewal',
    category: 'General',
    definition:
      'Continuation of an expiring policy for a new term, usually with updated premium and terms. Renewing on time preserves continuity benefits such as NCB, waiting-period credits and no-claim benefits.',
    example: 'A lapsed car policy may require a fresh inspection before own-damage cover resumes.',
    related: ['Grace Period', 'No Claim Bonus (NCB)', 'Waiting Period'],
  },
  {
    term: 'Portability',
    category: 'Health',
    definition:
      'The right to shift from one health insurer to another at renewal while carrying forward accumulated waiting-period credits and, where applicable, no-claim benefits.',
    example: 'Apply to the new insurer 30–45 days before your renewal date to port smoothly.',
    related: ['Waiting Period', 'Pre-existing Disease', 'Renewal'],
  },
  {
    term: 'Waiting Period',
    category: 'Health',
    definition:
      'A defined time after the policy starts during which specified illnesses, pre-existing diseases or maternity are not covered. Different categories have different durations.',
    example: 'A common initial waiting period is 30 days, except for accidental hospitalisation.',
    related: ['Pre-existing Disease', 'Portability', 'Exclusion'],
  },
  {
    term: 'Pre-existing Disease (PED)',
    category: 'Health',
    definition:
      'Any condition diagnosed or for which medical advice or treatment was received before the policy took effect, within the look-back period defined in the policy.',
    example: 'Diabetes diagnosed before buying the policy is a PED and usually becomes payable after the stated waiting period.',
    related: ['Waiting Period', 'Portability', 'Proposal Form'],
  },
  {
    term: 'Co-payment',
    category: 'Health',
    definition:
      'A percentage of each admissible claim that the policyholder pays out of pocket, often applied to senior-citizen plans or non-network treatment.',
    example: 'On a ₹1 lakh admissible bill with 10% co-payment, you bear ₹10,000 and the insurer pays ₹90,000.',
    related: ['Deductible', 'Reimbursement Claim', 'Super Top-up'],
  },
  {
    term: 'Super Top-up',
    category: 'Health',
    definition:
      'A health cover that sits above a chosen deductible or base sum insured and pays eligible hospitalisation costs above that threshold, up to the top-up limit.',
    example: 'A ₹10 lakh super top-up with a ₹5 lakh deductible can cover costs between ₹5 lakh and ₹15 lakh.',
    related: ['Deductible', 'Co-payment', 'Sum Insured'],
  },
  {
    term: 'Sum Insured',
    category: 'Health',
    definition:
      'The maximum amount an insurer will pay for covered hospitalisation expenses in a policy year, per member or shared across a family floater.',
    example: 'A ₹10 lakh family floater shares that annual limit across the insured members.',
    related: ['Super Top-up', 'Pre- and Post-Hospitalisation'],
  },
  {
    term: 'Pre- and Post-Hospitalisation',
    category: 'Health',
    definition:
      'Cover for eligible medical tests, consultations, diagnostics and medicines taken shortly before hospital admission and after discharge, as defined in the policy.',
    example: 'Many plans cover 30–60 days before and 60–180 days after hospitalisation, subject to limits.',
    related: ['Sum Insured', 'Reimbursement Claim', 'Day-care Procedure'],
  },
  {
    term: 'Day-care Procedure',
    category: 'Health',
    definition:
      'A medical treatment or procedure that requires admission to a hospital but not an overnight stay, such as dialysis, cataract surgery or chemotherapy sessions.',
    example: 'A day-care procedure is covered even though the stay is less than 24 hours.',
    related: ['Sum Insured', 'Waiting Period'],
  },
  {
    term: 'Network Provider',
    category: 'Health',
    definition:
      'Hospitals, diagnostic centres or garages that have an agreement with an insurer or TPA for cashless services. Network lists vary by insurer and can change.',
    example: 'Confirm cashless eligibility with the insurer or hospital before planned admission.',
    related: ['Cashless Facility', 'Pre-authorisation'],
  },
  {
    term: 'Pre-authorisation',
    category: 'Health',
    definition:
      'The insurer’s written approval before planned cashless hospitalisation. For emergencies, it is typically obtained shortly after admission.',
    example: 'Submit the treating doctor’s certificate and hospital estimate for pre-authorisation before a planned surgery.',
    related: ['Cashless Facility', 'Network Provider'],
  },
  {
    term: 'Reimbursement Claim',
    category: 'Health',
    definition:
      'A claim where you pay for covered medical treatment yourself and later submit bills and records to the insurer for reimbursement.',
    example: 'Treatment at a non-network hospital is usually paid for upfront and claimed through reimbursement.',
    related: ['Cashless Facility', 'Co-payment', 'Pre- and Post-Hospitalisation'],
  },
  {
    term: 'Depreciation',
    category: 'Motor',
    definition:
      'A reduction applied by the insurer to the value of replaced parts based on their age during an own-damage claim, unless Zero Depreciation cover applies.',
    example: 'Standard motor claims deduct depreciation on plastic and metal parts before settling the repair bill.',
    related: ['Zero Depreciation Cover', 'IDV (Insured Declared Value)', 'Excess'],
  },
  {
    term: 'Claim',
    category: 'General',
    definition:
      'A formal request by the policyholder or nominee for benefits under an insurance policy after a covered event occurs.',
    example: 'Intimating a car accident and submitting a repair estimate starts a motor claim.',
    related: ['Claim Settlement Ratio', 'Repudiation', 'Reimbursement Claim'],
  },
  {
    term: 'Repudiation',
    category: 'General',
    definition:
      'Rejection of a claim by an insurer, usually because the loss is not covered, falls under an exclusion, or required disclosures or documents were not made.',
    example: 'A claim for a condition excluded from the policy may be repudiated with written reasons.',
    related: ['Exclusion', 'Grievance Redressal', 'Claim Settlement Ratio'],
  },
  {
    term: 'Nominee',
    category: 'Life',
    definition:
      'The person named in the policy to receive the policy benefits in the event of the policyholder’s death. Minor nominees require an appointee.',
    example: 'The death benefit under a term plan is paid to the registered nominee.',
    related: ['Life Cover', 'Proposal Form', 'Endorsement'],
  },
  {
    term: 'Life Cover',
    category: 'Life',
    definition:
      'The sum assured payable to the nominee on the death of the life insured during the policy term, typically under a term insurance plan.',
    example: 'A ₹1 crore term plan pays ₹1 crore to the nominee if the insured dies during the term.',
    related: ['Term Insurance', 'Nominee', 'Rider'],
  },
  {
    term: 'Term Insurance',
    category: 'Life',
    definition:
      'A pure protection life insurance plan that covers a fixed term. It pays the sum assured to the nominee on death during the term and usually has no maturity benefit.',
    example: 'A 30-year-old non-smoker can buy large term cover for a relatively low premium.',
    related: ['Life Cover', 'Rider', 'Nominee'],
  },
  {
    term: 'Rider',
    category: 'Life',
    definition:
      'An optional benefit attached to a base policy for an extra premium, such as accidental death, critical illness or waiver of premium.',
    example: 'A critical illness rider pays a lump sum on diagnosis of a listed illness, subject to terms.',
    related: ['Add-on Cover', 'Life Cover', 'Term Insurance'],
  },
  {
    term: 'Trip Cancellation Cover',
    category: 'Travel',
    definition:
      'Travel insurance benefit that reimburses non-refundable pre-paid travel costs if a trip is cancelled or interrupted for a listed covered reason.',
    example: 'Cancellation due to sudden serious illness of the traveller or a close relative may be covered.',
    related: ['Trip Curtailment', 'Travel Insurance'],
  },
  {
    term: 'Trip Curtailment',
    category: 'Travel',
    definition:
      'Benefit for the unused portion of a trip when you must return home early due to a covered event, such as an emergency back home.',
    example: 'If you return early due to a family medical emergency, curtailment may cover lost prepaid hotel nights.',
    related: ['Trip Cancellation Cover', 'Travel Insurance'],
  },
  {
    term: 'Travel Insurance',
    category: 'Travel',
    definition:
      'A policy covering travel-related risks such as emergency medical treatment, evacuation, baggage loss or delay, trip cancellation, and personal accident during a trip.',
    example: 'International student plans often extend travel cover across the full duration of study.',
    related: ['Trip Cancellation Cover', 'Trip Curtailment'],
  },
  {
    term: 'Underinsurance',
    category: 'Home',
    definition:
      'A situation where the sum insured is lower than the actual value of the insured property or contents. Insurers may reduce a partial-loss payout proportionately.',
    example: 'Insuring a ₹50 lakh home for only ₹25 lakh can lead to a proportionate deduction on a small claim.',
    related: ['Reinstatement Value', 'Sum Insured'],
  },
  {
    term: 'Reinstatement Value',
    category: 'Home',
    definition:
      'The cost of rebuilding or replacing damaged property with new material of similar kind and quality, without deducting depreciation. Commonly used for home building valuation.',
    example: 'Building cover is usually based on reconstruction or reinstatement cost, excluding land value.',
    related: ['Underinsurance', 'Sum Insured'],
  },
  {
    term: 'Business Interruption',
    category: 'Business',
    definition:
      'Cover for lost income and additional costs incurred while a business is unable to operate normally because of an insured property damage event.',
    example: 'A fire at a factory may trigger business interruption cover for lost profits during repairs.',
    related: ['Professional Indemnity', 'Public Liability'],
  },
  {
    term: 'Professional Indemnity',
    category: 'Business',
    definition:
      'Liability insurance for professionals and service firms against claims alleging negligence, errors or omissions in the advice or services they provided.',
    example: 'A consultant facing a client claim for an error in advice can seek defence and damages cover under PI.',
    related: ['Public Liability', 'Business Interruption'],
  },
  {
    term: 'Public Liability',
    category: 'Business',
    definition:
      'Cover for legal liability toward third parties for bodily injury or property damage caused by the business’s premises or operations.',
    example: 'A customer slipping at a shop and suing for injury may be covered under public liability.',
    related: ['Professional Indemnity', 'Workers Compensation'],
  },
  {
    term: 'Workers Compensation',
    category: 'Business',
    definition:
      'Cover providing statutory compensation benefits to employees for injury, disability or death arising out of and in the course of employment, as required under applicable law.',
    example: 'A factory worker injured on duty can be compensated under the employer’s workers compensation policy.',
    related: ['Public Liability', 'Business Interruption'],
  },
  {
    term: 'Proposal Form',
    category: 'General',
    definition:
      'The application form containing details and declarations on which the insurer decides whether to accept the risk and on what terms. Inaccurate answers can affect claims.',
    example: 'Disclosing tobacco use and medical history accurately in the proposal form avoids claim disputes.',
    related: ['Pre-existing Disease (PED)', 'CKYC', 'Policy Wording'],
  },
  {
    term: 'Policy Wording',
    category: 'General',
    definition:
      'The legal document setting out the terms and conditions of an insurance contract, including coverage, exclusions, claims procedure and definitions.',
    example: 'Always read the policy wording and schedule before assuming a loss is covered.',
    related: ['Exclusion', 'Proposal Form', 'Endorsement'],
  },
  {
    term: 'Insurer',
    category: 'General',
    definition: 'The licensed entity that underwrites insurance risk, prices the policy, decides claims and issues the policy contract.',
    example: 'QuickCover is a technology platform; only an authorised insurer underwrites risk or issues a policy.',
    related: ['Policyholder', 'Underwriting', 'Policy Wording'],
  },
  {
    term: 'Policyholder',
    category: 'General',
    definition: 'The person or organization that purchases and owns the insurance policy contract.',
    example: 'A parent can be the policyholder paying premiums for a family floater covering spouse and children.',
    related: ['Insured', 'Insurer', 'Nominee'],
  },
  {
    term: 'Insured',
    category: 'General',
    definition: 'The specific person, vehicle, property or business interest protected under the insurance policy.',
    example: 'In a motor policy, the registered car listed on the schedule is the insured asset.',
    related: ['Policyholder', 'Sum Insured', 'Sum Assured'],
  },
  {
    term: 'Premium',
    category: 'General',
    definition: 'The amount payable to the insurer in return for insurance coverage over the specified policy period, plus applicable taxes.',
    example: 'Motor comprehensive premium combines third-party liability, own-damage cover, add-ons and applicable GST.',
    related: ['Underwriting', 'No Claim Bonus (NCB)', 'IDV (Insured Declared Value)'],
  },
  {
    term: 'Sum Assured',
    category: 'Life',
    definition: 'The agreed fixed benefit amount payable under a life or fixed-benefit policy when the specified insured event occurs.',
    example: 'A ₹1 crore term plan pays a ₹1 crore sum assured to the nominee on an admissible death claim.',
    related: ['Sum Insured', 'Life Cover', 'Term Insurance'],
  },
  {
    term: 'Beneficiary',
    category: 'Life',
    definition: 'The person or entity legally entitled to receive policy benefits under contract terms and applicable succession laws.',
    example: 'Depending on nomination and assignment status, a beneficiary receives eligible claim proceeds.',
    related: ['Nominee', 'Sum Assured'],
  },
  {
    term: 'Underwriting',
    category: 'General',
    definition: 'The insurer’s assessment of a proposed risk to decide acceptance at standard terms, modified pricing/exclusions, referral for tests, or decline.',
    example: 'A life proposal with a high sum assured may be referred for medical underwriting before approval.',
    related: ['Proposal Form', 'Insurer', 'Pre-existing Disease (PED)'],
  },
  {
    term: 'CIS (Customer Information Sheet)',
    category: 'General',
    definition: 'A plain-language summary document explaining a policy’s key coverage, limits, deductibles, waiting periods, exclusions and grievance contacts.',
    example: 'Read the CIS alongside the policy schedule before paying to verify key sub-limits and exclusions.',
    related: ['Policy Wording', 'Free-look Period', 'Exclusion'],
  },
  {
    term: 'TPA (Third-Party Administrator)',
    category: 'Health',
    definition: 'A registered entity appointed by an insurer to handle specified health insurance administration services such as cashless pre-authorisation and claim processing.',
    example: 'At a network hospital, the TPA desk coordinates pre-authorisation with your health insurer.',
    related: ['Cashless Facility', 'Network Provider', 'Pre-authorisation'],
  },
  {
    term: 'ULIP (Unit Linked Insurance Plan)',
    category: 'Life',
    definition: 'A life insurance contract combined with market-linked investment units; investment risk is borne by the policyholder and charges must be reviewed carefully.',
    example: 'Unlike pure term insurance, a ULIP’s fund value moves with market performance after applicable charges.',
    related: ['Term Insurance', 'Sum Assured', 'Free-look Period'],
  },
  {
    term: 'KYC (Know Your Customer)',
    category: 'General',
    definition: 'Mandatory identity and address verification conducted through authorised channels before policy issuance or specified claim payouts.',
    example: 'Verification may use CKYC, Aadhaar/DigiLocker consent or other insurer-approved documents.',
    related: ['CKYC', 'PAN (Permanent Account Number)', 'Proposal Form'],
  },
  {
    term: 'PAN (Permanent Account Number)',
    category: 'General',
    definition: 'A 10-character alphanumeric tax identifier issued in India, often requested for KYC, high-value proposals, tax deductions or claim payouts.',
    example: 'A valid PAN follows the format AAAAA9999A (five letters, four digits, one letter).',
    related: ['KYC (Know Your Customer)', 'CKYC'],
  },
  {
    term: 'RTO (Regional Transport Office)',
    category: 'Motor',
    definition: 'The state transport office where a vehicle is registered. RTO location is encoded in the first four characters of standard Indian plates and affects motor rating zones.',
    example: 'In KA04DK8337, KA indicates Karnataka and 04 identifies the specific Bengaluru RTO.',
    related: ['IDV (Insured Declared Value)', 'Third-Party Cover'],
  },
  {
    term: 'PIN Code',
    category: 'General',
    definition: 'India’s six-digit Postal Index Number identifying a delivery region; frequently used in health, motor and property rating zones.',
    example: 'Health insurers may price plans differently across metro and non-metro PIN code zones.',
    related: ['Sum Insured', 'Underwriting'],
  },
  {
    term: 'RBAC (Role-Based Access Control)',
    category: 'General',
    definition: 'A security model that restricts system actions and data access based on assigned user roles such as Customer, Agent, Claims Manager or Auditor.',
    example: 'Under RBAC, a Customer can read only their own policies and an Auditor has read-only access to logs.',
    related: ['MFA (Multi-Factor Authentication)', 'API'],
  },
  {
    term: 'MFA (Multi-Factor Authentication)',
    category: 'General',
    definition: 'An additional verification step beyond a password (such as an OTP or authenticator code) required for privileged accounts and sensitive actions.',
    example: 'Administrators managing settings or refunds should enable MFA on top of strong passwords.',
    related: ['RBAC (Role-Based Access Control)', 'KYC (Know Your Customer)'],
  },
  {
    term: 'API (Application Programming Interface)',
    category: 'General',
    definition: 'A structured backend interface through which QuickCover exchanges validated data with authorised insurer, payment, KYC and notification systems.',
    example: 'Only the backend API calls insurer rating services; private credentials are never sent to the browser.',
    related: ['Webhook', 'Idempotency'],
  },
  {
    term: 'Webhook',
    category: 'General',
    definition: 'An automated, signature-verified server-to-server notification sent by an external provider (such as a payment gateway) when an event occurs.',
    example: 'A signed Razorpay webhook confirms payment capture even if the customer closes the browser tab.',
    related: ['Idempotency', 'API (Application Programming Interface)'],
  },
  {
    term: 'Idempotency',
    category: 'General',
    definition: 'A reliability safeguard ensuring that repeated or retried requests (such as duplicate webhooks) produce the same outcome without creating duplicate charges or policies.',
    example: 'If a payment gateway delivers the same captured event twice, the second event is safely ignored.',
    related: ['Webhook', 'API (Application Programming Interface)'],
  },
];
