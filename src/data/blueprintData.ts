/**
 * Structured product blueprint data sourced from:
 * "QuickCover Insurance — Full Project Summary & End-to-End Product Blueprint" (28 Dec 2026).
 *
 * IMPORTANT: Blueprint data defines target capabilities, boundaries and terminology —
 * it does NOT assert active licenses, insurer partnerships, or production integrations.
 */

export interface OperatingModelEntry {
  model: string;
  role: string;
  boundary: string;
}

export const OPERATING_MODELS: OperatingModelEntry[] = [
  {
    model: 'Insurer',
    role: 'Underwrites risk and issues insurance policies',
    boundary: 'Requires insurer authorization and capital/governance obligations.',
  },
  {
    model: 'Insurance broker',
    role: 'Arranges insurance for customers under broker authorization',
    boundary: 'Must comply with applicable broker regulations.',
  },
  {
    model: 'Corporate agent',
    role: 'Distributes products under applicable corporate-agent authorization',
    boundary: 'Product and insurer tie-ups are governed by applicable rules.',
  },
  {
    model: 'Web aggregator',
    role: 'Provides permitted online insurance comparison and distribution',
    boundary: 'Must meet applicable web aggregator requirements.',
  },
  {
    model: 'Technology provider',
    role: 'Supplies software and workflow technology to authorized entities',
    boundary: 'Must not represent itself as an insurer or conduct unauthorized distribution.',
  },
  {
    model: 'TPA (Third-Party Administrator)',
    role: 'Provides specified health insurance administration services',
    boundary: 'Requires applicable registration and operates within permitted scope.',
  },
];

export const CRITICAL_DISTINCTION =
  'Building a quote interface does not authorize QuickCover to sell insurance. A payment success response does not prove policy issuance. A claims dashboard does not give QuickCover authority to approve or repudiate a claim where that decision belongs to the insurer. The platform must show the responsible insurer and preserve its authoritative decisions.';

export interface DepartmentResponsibility {
  department: string;
  responsibilities: string;
}

export const DEPARTMENTS: DepartmentResponsibility[] = [
  { department: 'Leadership', responsibilities: 'Strategy, governance, risk appetite and business performance' },
  { department: 'Sales & distribution', responsibilities: 'Leads, customer education, quotes, renewals and distribution' },
  { department: 'Underwriting', responsibilities: 'Risk evaluation, information requests and acceptance decisions' },
  { department: 'Claims', responsibilities: 'Claim intake, assessment coordination, decisions and settlement operations' },
  { department: 'Customer service', responsibilities: 'Enquiries, complaints, policy servicing and communication' },
  { department: 'Finance', responsibilities: 'Premium records, refunds, reconciliation, accounting and commissions' },
  { department: 'Operations', responsibilities: 'Policy administration, documents, workflow and provider coordination' },
  { department: 'Compliance & legal', responsibilities: 'Licensing, regulatory interpretation, advertising review and audits' },
  { department: 'Technology & security', responsibilities: 'Engineering, infrastructure, integrations and cybersecurity' },
];

export const SEGREGATION_OF_DUTIES =
  'A user who initiates a payment or refund should not automatically have authority to approve it. Claims decisions, financial adjustments, privileged access and sensitive data access must use role-based authorization, approval limits and audit trails.';

export interface PolicyLifecycleStage {
  stage: string;
  platformResponsibility: string;
  authoritativeResult: string;
}

export const POLICY_LIFECYCLE_STAGES: PolicyLifecycleStage[] = [
  { stage: 'Registration', platformResponsibility: 'Create account, collect necessary details and consent', authoritativeResult: 'Verified identity status where applicable' },
  { stage: 'Discovery', platformResponsibility: 'Explain products and collect needs', authoritativeResult: 'Customer-selected product' },
  { stage: 'Quote', platformResponsibility: 'Collect rating inputs and request insurer pricing', authoritativeResult: 'Insurer quote reference and validity' },
  { stage: 'Proposal', platformResponsibility: 'Collect declarations and documents', authoritativeResult: 'Submitted proposal reference' },
  { stage: 'Underwriting', platformResponsibility: 'Display information requests and decisions', authoritativeResult: 'Insurer underwriting outcome' },
  { stage: 'Payment', platformResponsibility: 'Create order and verify gateway events', authoritativeResult: 'Verified payment transaction' },
  { stage: 'Issuance', platformResponsibility: 'Retrieve and store issued policy documents', authoritativeResult: 'Insurer policy number and status' },
  { stage: 'Servicing', platformResponsibility: 'Manage requests and route endorsements', authoritativeResult: 'Insurer-confirmed endorsement' },
  { stage: 'Renewal', platformResponsibility: 'Remind, quote and collect renewal request', authoritativeResult: 'Insurer-confirmed renewed policy' },
  { stage: 'Claim', platformResponsibility: 'Intimate and track claim', authoritativeResult: 'Insurer claim decision and settlement' },
  { stage: 'Closure', platformResponsibility: 'Preserve documents and audit history', authoritativeResult: 'Completed service record' },
];

export const PAYMENT_EXCEPTION_RULES: { exception: string; requiredBehavior: string }[] = [
  { exception: 'Payment pending', requiredBehavior: 'Show pending; poll or reconcile according to gateway contract.' },
  { exception: 'Payment failed', requiredBehavior: 'Do not issue policy; allow safe retry where permitted.' },
  { exception: 'Payment succeeded, issuance pending', requiredBehavior: 'Show paid / issuance pending; reconcile with insurer.' },
  { exception: 'Duplicate webhook', requiredBehavior: 'Idempotently ignore duplicate business effects.' },
  { exception: 'Insurer timeout', requiredBehavior: 'Retain request reference and retry safely; do not create duplicate policies.' },
  { exception: 'Amount mismatch', requiredBehavior: 'Stop issuance and raise reconciliation exception.' },
  { exception: 'Policy issued but notification failed', requiredBehavior: 'Keep policy active and retry notification independently.' },
];

export const PRODUCT_TAXONOMY_BLUEPRINT = {
  life: ['Term life', 'Whole life', 'Endowment', 'Money-back', 'ULIP', 'Child plan', 'Pension / annuity', 'Group life'],
  health: ['Individual health', 'Family floater', 'Senior citizen', 'Group health', 'Critical illness', 'Personal accident', 'Top-up', 'Super top-up', 'Hospital cash', 'Maternity'],
  motor: ['Third-party', 'Own damage', 'Comprehensive', 'Standalone own damage', 'Two-wheeler', 'Commercial vehicle', 'Electric vehicle'],
  motorAddOns: ['Zero depreciation', 'Roadside assistance', 'Engine protection', 'Return to invoice', 'Consumables cover', 'Key replacement', 'NCB protection', 'Tyre protection', 'Personal belongings cover'],
  propertyAndHome: ['Home building and contents', 'Fire and special perils', 'Burglary', 'Industrial all-risk', 'Machinery breakdown', 'Electronic equipment', 'Business interruption', 'Construction and erection all-risk'],
  travel: ['Emergency overseas medical expenses', 'Emergency evacuation and repatriation', 'Trip cancellation or interruption', 'Flight delay and missed connection', 'Baggage loss or delay', 'Passport loss', 'Personal liability'],
  businessAndSpecialist: ['Marine cargo and hull', 'Public and product liability', 'Professional indemnity', 'Directors and officers', 'Cyber insurance', 'Employee compensation', 'Fidelity guarantee', 'Engineering and aviation', 'Crop, livestock, rural and microinsurance', 'Credit and surety insurance'],
} as const;

export const FREE_LOOK_DISCLOSURE =
  'Free-look rights vary by product and applicable regulation. The 2024 policyholder framework provides a 30-day free-look period for specified new individual health policies of at least one-year tenure and life policies, subject to conditions and permitted deductions. Validate current rules and product applicability before coding.';

export const REGULATOR_RESOURCES = [
  { label: 'IRDAI Official Portal', url: 'https://irdai.gov.in/', note: 'Regulations, master circulars and amendments' },
  { label: 'IRDAI Bima Bharosa', url: 'https://bimabharosa.irdai.gov.in/', note: 'Official policyholder grievance escalation portal' },
  { label: 'India Code', url: 'https://www.indiacode.nic.in/', note: 'Central statutes including Motor Vehicles Act, 1988' },
  { label: 'Parivahan', url: 'https://parivahan.gov.in/', note: 'Official vehicle registration & transport portal' },
] as const;

export const KPI_DEFINITIONS: { kpi: string; definition: string }[] = [
  { kpi: 'Lead conversion', definition: 'Issued policies divided by qualified leads for the same cohort.' },
  { kpi: 'Quote conversion', definition: 'Issued policies divided by quotes for the same cohort.' },
  { kpi: 'Renewal rate', definition: 'Renewed eligible policies divided by eligible expiring policies.' },
  { kpi: 'Average claim amount', definition: 'Defined claim amount total divided by claim count; specify gross/net and period.' },
  { kpi: 'Open claims', definition: 'Claims not in a terminal status at reporting time.' },
  { kpi: 'Premium collected', definition: 'Verified successful premium transactions, net/gross basis clearly stated.' },
  { kpi: 'Settlement ratio', definition: 'Use the applicable regulator/insurer-defined methodology; never invent a substitute and label it official.' },
];

export const BLUEPRINT_RISKS: { risk: string; impact: string; mitigation: string }[] = [
  { risk: 'Operating model or licensing unclear', impact: 'Unauthorized regulated activity', mitigation: 'Obtain legal/regulatory review before distribution features go live.' },
  { risk: 'No insurer API agreement', impact: 'No genuine quotes or policy issuance', mitigation: 'Secure insurer partnership and sandbox/API specifications.' },
  { risk: 'Mock prices presented as real', impact: 'Customer harm and misleading claims', mitigation: 'Clearly label estimates and block purchase until verified integration.' },
  { risk: 'Payment/issuance mismatch', impact: 'Customer paid but policy not issued', mitigation: 'Separate states, reconciliation and exception handling.' },
  { risk: 'Incorrect product rules', impact: 'Incorrect coverage or claim expectations', mitigation: 'Use versioned insurer-approved wording and product configuration.' },
  { risk: 'Sensitive data exposure', impact: 'Privacy, financial and reputational harm', mitigation: 'Encryption, least privilege, access logs and incident response.' },
  { risk: 'Regulatory changes', impact: 'Outdated disclosures and workflows', mitigation: 'Compliance owner and configurable rules with review dates.' },
  { risk: 'Provider data stale', impact: 'Incorrect hospital/garage or service info', mitigation: 'Verified data feeds, timestamps and update ownership.' },
  { risk: 'Claims status mismatch', impact: 'Customer misinformation', mitigation: 'Use insurer status mapping and show last sync time.' },
  { risk: 'Operational bottlenecks', impact: 'Delayed service and unresolved cases', mitigation: 'Queue monitoring, ownership, escalation and capacity planning.' },
];
