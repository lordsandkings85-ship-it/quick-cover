export interface ClaimTypeGuide {
  id: 'motor' | 'health' | 'life' | 'travel' | 'home' | 'business';
  label: string;
  bestFor: string;
  summary: string;
  firstSteps: string[];
  documents: string[];
  notes: string[];
}

export const CLAIM_TYPE_GUIDES: ClaimTypeGuide[] = [
  {
    id: 'motor',
    label: 'Motor',
    bestFor: 'Car & bike accidents, theft, fire or flood damage',
    summary:
      'Inform the insurer as soon as reasonably possible. For accidents involving third parties, injury or theft, file a police complaint (FIR / general diary) — most policies require it.',
    firstSteps: [
      'Move to safety, note the date, time, location and other vehicle details.',
      'Call the insurer’s toll-free claims line or register the claim through the insurer / intermediary app.',
      'Do not get repairs started before the insurer authorises a survey, except for minor running repairs needed for safety.',
      'For theft, file an FIR immediately and inform the police; keep the keys and registration documents safe.',
    ],
    documents: [
      'Duly filled motor claim form',
      'Policy schedule and certificate of insurance',
      'Driving licence of the person driving at the time of the incident',
      'Registration certificate (RC) and valid fitness / PUC where applicable',
      'FIR / police complaint copy (for accident, theft, third-party damage or injury)',
      'Repair estimate from an authorised garage and photographs of damage',
      'Surveyor report, arranged by the insurer where required',
      'Subrogation / discharge voucher on settlement',
    ],
    notes: [
      'Driving without a valid licence, under the influence of alcohol or drugs, or using the vehicle for purposes not covered are typical exclusions.',
      'Zero Depreciation, Consumables and similar add-ons only apply if purchased and in force.',
      'Depreciation, deductibles and policy excess are applied as per the policy wording.',
    ],
  },
  {
    id: 'health',
    label: 'Health',
    bestFor: 'Hospitalisation, day-care procedures and listed medical expenses',
    summary:
      'For planned treatment, ask the hospital to send a cashless pre-authorisation request to the insurer or TPA in advance. For emergencies, intimate the insurer within the window stated in your policy (commonly 24–48 hours).',
    firstSteps: [
      'For emergency admission, notify the insurer / TPA helpline as soon as the patient is stable.',
      'For planned admission, submit the doctor’s advice and hospital estimate for pre-authorisation at least 48–72 hours ahead where possible.',
      'Keep the hospital’s original bills, payment receipts, investigation reports and discharge summary.',
      'If you use a non-network hospital, you will usually pay upfront and claim by reimbursement afterwards.',
    ],
    documents: [
      'Completed health claim form',
      'Policy details and health card / TPA card',
      'Hospital discharge summary and doctor’s certificates',
      'Original hospital bills, payment receipts and itemised pharmacy bills',
      'Investigation and diagnostic reports (lab, imaging, histopathology where relevant)',
      'Indoor case papers / admission record from the hospital',
      'KYC documents as requested by the insurer / TPA',
      'For accidents, FIR / medico-legal record if applicable',
    ],
    notes: [
      'Initial waiting periods (commonly 30 days), specified-disease waiting periods and pre-existing disease waiting periods apply as stated in the policy.',
      'Sub-limits, room-rent caps, co-payment and deductibles reduce the payable amount as per policy terms.',
      'Disclose pre-existing conditions accurately at proposal — non-disclosure is a common reason for claim disputes.',
    ],
  },
  {
    id: 'life',
    label: 'Life',
    bestFor: 'Death benefit claims by nominees and survival / maturity benefits',
    summary:
      'For a death claim, the registered nominee or entitled claimant notifies the insurer promptly and submits the claim form, death certificate and required verification records. Maturity claims follow a separate survival verification process.',
    firstSteps: [
      'Notify the authorised life insurer’s claims desk with the policy number and claimant contact details.',
      'Collect the original or certified death certificate and hospital / police records where applicable.',
      'Submit identity proof, relationship proof and bank account details of the nominee or entitled claimant.',
      'Track insurer verification updates and keep copies of all submitted acknowledgements.',
    ],
    documents: [
      'Completed life insurance claim form',
      'Policy bond / policy schedule',
      'Certified death certificate issued by the competent authority',
      'Nominee identity proof (PAN / Aadhaar / passport) and cancelled cheque / bank details',
      'Medical records, hospital discharge summary or attending physician certificate where applicable',
      'FIR / post-mortem / final police report in case of accidental or unnatural death',
    ],
    notes: [
      'Under Section 45 of the Insurance Act (subject to current statutory rules), misrepresentation and fraud provisions govern claim investigation windows.',
      'A missing document triggers a request for information rather than an automatic rejection; always respond within the insurer’s requested timeframe.',
      'Riders (accidental death, critical illness, waiver of premium) require separate supporting evidence specific to the rider wording.',
    ],
  },
  {
    id: 'travel',
    label: 'Travel',
    bestFor: 'Medical emergencies abroad, trip cancellation, baggage loss or delay',
    summary:
      'Contact the insurer’s 24×7 assistance partner before undergoing non-emergency treatment or paying large amounts where possible. In an emergency, get treated first and notify the assistance line as soon as you can.',
    firstSteps: [
      'Call the insurer / assistance partner’s emergency number listed on your policy document.',
      'Keep all original bills, prescriptions, medical reports, boarding passes, tickets and invoices.',
      'For baggage loss or delay, obtain a written report from the airline or airport authority.',
      'For trip cancellation, collect cancellation invoices and documentary proof of the covered reason.',
    ],
    documents: [
      'Travel claim form',
      'Policy schedule and passport / ticket copies',
      'Original medical bills, prescriptions, diagnosis and discharge records',
      'Airline property irregularity report (PIR) for baggage claims',
      'Cancellation invoices and proof of non-refundable expenses',
      'Police report for theft or loss where applicable',
      'Boarding passes, visa copies and travel itinerary',
    ],
    notes: [
      'Pre-existing conditions are generally excluded unless declared and specifically covered.',
      'Adventure sports, self-inflicted injury, travel against medical advice and pandemics may be excluded or restricted.',
      'Trip cancellation pays only for listed covered reasons, not a change of mind.',
    ],
  },
  {
    id: 'home',
    label: 'Home',
    bestFor: 'Fire, flood, storm, earthquake, burglary or contents damage',
    summary:
      'Report the loss quickly and take reasonable steps to prevent further damage. For burglary, theft or arson, file an FIR with the local police and inform the insurer immediately.',
    firstSteps: [
      'Make the property safe (switch off power / gas) and prevent further damage where reasonably possible.',
      'Photograph or film the damage before moving or discarding anything, except to prevent further loss.',
      'File an FIR for burglary or theft and inform the insurer within the time stated in the policy.',
      'Do not begin repairs before the insurer’s surveyor inspects the loss, unless emergency repairs are needed to secure the property.',
    ],
    documents: [
      'Completed home claim form',
      'Policy schedule and property / contents details',
      'FIR / police report for burglary or theft',
      'Photographs / video of damage and list of damaged or lost items',
      'Purchase invoices or valuation reports for expensive items where available',
      'Repair or reconstruction estimates from contractors',
      'Surveyor report arranged by the insurer',
    ],
    notes: [
      'Damage from wear and tear, gradual deterioration, insects, war or nuclear risk is typically excluded.',
      'Underinsurance (insuring the property for less than its actual value) can lead to proportionate deduction on partial losses.',
      'High-value jewellery and valuables may have sub-limits or require separate declaration.',
    ],
  },
  {
    id: 'business',
    label: 'Business',
    bestFor: 'Commercial property, liability, cyber and employee-related incidents',
    summary:
      'Notify the insurer promptly and preserve evidence. Commercial claims are usually reviewed by a surveyor and may need additional documentation such as financial records, contracts or incident logs. Do not admit liability without the insurer’s consent where a liability claim is involved.',
    firstSteps: [
      'Secure the premises, isolate the cause and take steps to limit further loss.',
      'Notify the insurer within the policy’s required timeframe and record the claim reference.',
      'Preserve damaged property, stock and records for the surveyor’s inspection.',
      'For liability, cyber or legal notices, forward them to the insurer without delay and avoid making admissions.',
    ],
    documents: [
      'Completed commercial claim form',
      'Policy schedule and list of insured assets / locations',
      'FIR, fire brigade report or incident report where applicable',
      'Stock records, purchase invoices, fixed-asset register and financial statements',
      'Repair / replacement estimates and surveyor reports',
      'Legal notices, contracts or cyber incident logs for liability and cyber claims',
      'Proof of lost revenue / business interruption workings where claimed',
    ],
    notes: [
      'Commercial claims are assessed under the specific wording of the opted covers (property, liability, cyber, workers compensation).',
      'Coverage and limits depend on the declarations (turnover, employee count, sum insured) accepted by the underwriter.',
      'Business interruption requires the underlying property damage to be a covered event.',
    ],
  },
];

export const CLAIM_PROCESS_STEPS = [
  {
    title: 'Register / intimate the claim',
    description:
      'Inform the authorised insurer or intermediary as soon as possible with your policy number, what happened and the date of the incident. Save the claim reference number.',
  },
  {
    title: 'Submit the required documents',
    description:
      'Complete the claim form and upload or send the documents specific to your claim type. Respond promptly to any follow-up queries.',
  },
  {
    title: 'Assessment or survey',
    description:
      'The insurer may appoint a surveyor for motor, property or commercial losses, or ask a TPA / medical team to review health records. Cooperate with the assessment.',
  },
  {
    title: 'Decision by the insurer',
    description:
      'The insurer approves, approves with deductions, or rejects the claim with reference to policy terms, exclusions and submitted documents.',
  },
  {
    title: 'Settlement and discharge',
    description:
      'On approval, the insurer settles the payable amount as per the policy and asks for a discharge voucher or NEFT details. Keep copies of the settlement letter.',
  },
];

export const CLAIM_LIFECYCLE_STAGES = [
  { stage: 'Draft', description: 'Customer has started but not submitted claim details.' },
  { stage: 'Submitted', description: 'Claim intimation has been submitted.' },
  { stage: 'Registered', description: 'Insurer or authorized claims system has registered the claim.' },
  { stage: 'Documents required', description: 'Additional evidence has been requested.' },
  { stage: 'Under review', description: 'Policy, event and documents are being assessed.' },
  { stage: 'Inspection / investigation', description: 'Survey, medical review or investigation is underway where applicable.' },
  { stage: 'Approved', description: 'Insurer has approved eligible benefit or amount.' },
  { stage: 'Partially approved', description: 'Some items or amounts are approved and others are disallowed.' },
  { stage: 'Rejected', description: 'Insurer has issued a rejection decision with reasons.' },
  { stage: 'Payment processing', description: 'Settlement payment is being processed.' },
  { stage: 'Settled', description: 'Insurer-confirmed settlement has been completed.' },
  { stage: 'Closed', description: 'Claim record is closed under applicable process.' },
] as const;

export const CLAIM_ROLES = [
  { role: 'Claims executive', responsibility: 'Intake, initial completeness and customer communication' },
  { role: 'Claims officer', responsibility: 'Review, coordination and workflow updates' },
  { role: 'Surveyor / loss assessor', responsibility: 'Assessment when appointed and required' },
  { role: 'Medical reviewer', responsibility: 'Authorized review of medical information' },
  { role: 'Investigation officer', responsibility: 'Referred case investigation' },
  { role: 'Claims manager', responsibility: 'Oversight and delegated review' },
  { role: 'Finance officer', responsibility: 'Settlement payment and reconciliation' },
  { role: 'Compliance', responsibility: 'Audit, complaints and regulatory oversight' },
] as const;

export const CLAIM_REGULATORY_CAUTION =
  'Applicable IRDAI policyholder rules include specific timelines for relevant health cashless pre-authorization, discharge authorization and health reimbursement claims. Always check the current official circular before configuring SLA deadlines; never promise that every claim settles within one generic period. A missing document alone should trigger a request for information rather than an automatic rejection.';

export const CLAIM_FAQ_IDS = [
  'claim-approval',
  'claim-timeline',
  'claim-documents',
  'claim-track-mismatch',
  'health-waiting-periods',
];
