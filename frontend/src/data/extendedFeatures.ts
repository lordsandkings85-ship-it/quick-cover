export interface LanguageOption {
  code: string;
  name: string;
  native: string;
  rtl?: boolean;
}

export const LANGUAGES_14: LanguageOption[] = [
  { code: 'EN', name: 'English', native: 'English' },
  { code: 'HI', name: 'Hindi', native: 'हिन्दी (Hindi)' },
  { code: 'MR', name: 'Marathi', native: 'मराठी (Marathi)' },
  { code: 'BN', name: 'Bengali', native: 'বাংলা (Bengali)' },
  { code: 'TE', name: 'Telugu', native: 'తెలుగు (Telugu)' },
  { code: 'TA', name: 'Tamil', native: 'தமிழ் (Tamil)' },
  { code: 'UR', name: 'Urdu', native: 'اردو (Urdu)', rtl: true },
  { code: 'GU', name: 'Gujarati', native: 'ગુજરાતી (Gujarati)' },
  { code: 'KN', name: 'Kannada', native: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ML', name: 'Malayalam', native: 'മലയാളം (Malayalam)' },
  { code: 'OR', name: 'Oriya', native: 'ଓଡ଼ିଆ (Oriya)' },
  { code: 'PA', name: 'Punjabi', native: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'MAI', name: 'Maithili', native: 'मैथिली (Maithili)' },
  { code: 'AS', name: 'Assamese', native: 'অসমীয়া (Assamese)' },
];

export interface DictionaryTerm {
  term: string;
  category: 'Motor' | 'Health' | 'Life' | 'General';
  definition: string;
  example: string;
}

export const INSURANCE_DICTIONARY: DictionaryTerm[] = [
  { term: 'Zero Depreciation', category: 'Motor', definition: 'Add-on cover that waives depreciation on replaced plastic, rubber, glass, and metal parts during a claim.', example: 'If a bumper costs ₹12,000, Zero Dep reimburses full value instead of deducting 50%.' },
  { term: 'IDV (Insured Declared Value)', category: 'Motor', definition: 'Maximum sum insured your insurer pays if your vehicle is stolen or declared a total loss.', example: 'Based on ex-showroom price minus age-based depreciation.' },
  { term: 'NCB (No Claim Bonus)', category: 'Motor', definition: 'Reward discount earned for every claim-free policy year on your own-damage premium.', example: 'With NCB Scaler, discounts can climb up to 90% in eligible plans.' },
  { term: 'Own Damage (OD)', category: 'Motor', definition: 'Covers accidental damage, fire, theft, and natural calamities affecting your own insured vehicle.', example: 'Can be bought standalone if you already have a valid Third-Party policy.' },
  { term: 'Third-Party Cover', category: 'Motor', definition: 'Legally mandatory cover paying for injuries or property damage caused to others by your vehicle.', example: 'Does not pay for repairs to your own car.' },
  { term: 'Return to Invoice (RTI)', category: 'Motor', definition: 'Add-on bridging the gap between IDV and the original invoice value (including road tax & registration).', example: 'Helpful for cars under 3 years old in case of theft or total loss.' },
  { term: 'Pay as you Drive', category: 'Motor', definition: 'Usage-based car insurance offering discounted OD premiums when annual mileage stays within chosen bands.', example: 'Ideal for hybrid workers driving under 10,000 km/year.' },
  { term: 'Sum Insured', category: 'Health', definition: 'Maximum annual amount the insurer pays toward eligible hospitalization and medical bills.', example: 'A ₹10 Lakh policy covers bills up to ₹10 Lakh in that policy year.' },
  { term: 'Copay', category: 'Health', definition: 'Percentage of every admissible claim bill that the policyholder agrees to pay out of pocket.', example: 'On a ₹1 Lakh bill with 10% copay, you pay ₹10,000 and insurer pays ₹90,000.' },
  { term: 'Deductible', category: 'Health', definition: 'Fixed threshold amount paid before the insurer starts paying, common in Super Top-up policies.', example: 'With a ₹5 Lakh deductible, bills above ₹5 Lakh are covered by the top-up.' },
  { term: 'Waiting Period', category: 'Health', definition: 'Initial duration after buying a policy during which specific illnesses or PEDs are not yet covered.', example: 'Porting a policy transfers your accrued waiting-period credits.' },
  { term: 'Pre- & Post-Hospitalization', category: 'Health', definition: 'Medical tests, medicines, and follow-up visits incurred days before admission and after discharge.', example: 'Commonly 30–60 days pre and 60–180 days post hospitalization.' },
  { term: 'No Room Rent Capping', category: 'Health', definition: 'Allows selecting any eligible hospital room category without triggering proportionate deductions.', example: 'Avoids unexpected out-of-pocket deductions on surgeon and ICU fees.' },
  { term: 'Cashless Network', category: 'General', definition: 'Empaneled hospitals and workshops where approved repair/medical bills are settled directly by the insurer.', example: '16,500+ hospitals and 12,000+ garages nationwide.' },
  { term: 'Consumables Cover', category: 'General', definition: 'Covers non-recoverable items used during claims like gloves, syringes, nuts, bolts, engine oil, and coolant.', example: 'Prevents small line items from piling up on final settlement bills.' },
  { term: 'CKYC Number', category: 'General', definition: 'Unique 14-digit Central KYC identifier issued via CERSAI for paperless verification across finance.', example: 'Reused when opening insurance, banking, or mutual fund accounts.' },
  { term: 'Free-Look Period', category: 'Life', definition: 'Window after receiving policy documents to review terms and cancel for a refund if dissatisfied.', example: 'Typically 15–30 days from receipt of electronic/physical policy copy.' },
  { term: 'Rider', category: 'Life', definition: 'Optional extra benefit added to a base life policy such as critical illness or accidental disability.', example: 'Tailors protection without buying a separate standalone policy.' },
  { term: 'Portability', category: 'Health', definition: 'Right to switch your health insurer at renewal without losing earned waiting-period or bonus credits.', example: 'Apply 45 days before renewal date for seamless continuity.' },
  { term: 'Endorsement', category: 'General', definition: 'Written modification updating details like address, nominee, vehicle number, or add-on mid-term.', example: 'Instant digital endorsements avoid policy validity mismatches.' },
];

export interface NetworkLocation {
  id: string;
  name: string;
  city: string;
  type: 'Hospital' | 'Garage';
  area: string;
  cashless: boolean;
  rating: string;
  phone: string;
}

export const CASHLESS_NETWORK: NetworkLocation[] = [
  { id: 'n1', name: 'Apollo Speciality Hospital', city: 'Bengaluru', type: 'Hospital', area: 'Jayanagar', cashless: true, rating: '4.8', phone: '080-4000-1122' },
  { id: 'n2', name: 'Manipal Hospital', city: 'Bengaluru', type: 'Hospital', area: 'Old Airport Road', cashless: true, rating: '4.7', phone: '080-2502-4444' },
  { id: 'n3', name: 'Apex AutoCare Workshop', city: 'Bengaluru', type: 'Garage', area: 'Koramangala', cashless: true, rating: '4.6', phone: '080-4120-9911' },
  { id: 'n4', name: 'Kokilaben Dhirubhai Hospital', city: 'Mumbai', type: 'Hospital', area: 'Andheri West', cashless: true, rating: '4.9', phone: '022-4269-6969' },
  { id: 'n5', name: 'Metro Motors Service Hub', city: 'Mumbai', type: 'Garage', area: 'Lower Parel', cashless: true, rating: '4.6', phone: '022-2491-3300' },
  { id: 'n6', name: 'Max Super Speciality Hospital', city: 'Delhi', type: 'Hospital', area: 'Saket', cashless: true, rating: '4.8', phone: '011-2651-5050' },
  { id: 'n7', name: 'Capital Drive Collision Center', city: 'Delhi', type: 'Garage', area: 'Okhla Phase II', cashless: true, rating: '4.5', phone: '011-4052-7788' },
  { id: 'n8', name: 'Sahyadri Super Speciality', city: 'Pune', type: 'Hospital', area: 'Deccan Gymkhana', cashless: true, rating: '4.7', phone: '020-6721-5000' },
  { id: 'n9', name: 'Deccan Prime Bodyshop', city: 'Pune', type: 'Garage', area: 'Baner', cashless: true, rating: '4.6', phone: '020-2729-1818' },
  { id: 'n10', name: 'MIOT International', city: 'Chennai', type: 'Hospital', area: 'Manapakkam', cashless: true, rating: '4.8', phone: '044-4200-2288' },
  { id: 'n11', name: 'Yashoda Hospitals', city: 'Hyderabad', type: 'Hospital', area: 'Somajiguda', cashless: true, rating: '4.7', phone: '040-4567-4567' },
  { id: 'n12', name: 'Sterling Hospital', city: 'Ahmedabad', type: 'Hospital', area: 'Memnagar', cashless: true, rating: '4.6', phone: '079-4001-1111' },
];

export interface DemoPolicy {
  id: string;
  product: string;
  category: 'Motor' | 'Health' | 'Travel' | 'Life';
  insuredObject: string;
  validTill: string;
  sumInsured: string;
  premium: string;
  status: 'Active' | 'Expiring Soon';
  ncb?: string;
}

export const DEMO_POLICIES: DemoPolicy[] = [
  { id: 'QC-MOT-884120', product: 'Comprehensive Car + Zero Dep', category: 'Motor', insuredObject: 'KA04DK8337 • SUV', validTill: '18 Mar 2027', sumInsured: '₹11.4 Lakh IDV', premium: '₹9,840/yr', status: 'Active', ncb: '50% NCB (Scaler Eligible)' },
  { id: 'QC-HLT-552904', product: 'Health Infinity Wallet', category: 'Health', insuredObject: 'Self, Spouse (2 Members)', validTill: '29 Jan 2027', sumInsured: '₹15 Lakh + Unlimited Restore', premium: '₹1,280/mo', status: 'Expiring Soon' },
  { id: 'QC-TRV-220198', product: 'International Travel (Europe)', category: 'Travel', insuredObject: 'Single Trip • 10 Days', validTill: '15 Feb 2027', sumInsured: '$250K Medical', premium: '₹1,190', status: 'Active' },
  { id: 'QC-LIF-901234', product: 'Glow Plus Term Life', category: 'Life', insuredObject: 'Level Cover till Age 65', validTill: '01 Dec 2056', sumInsured: '₹1 Crore', premium: '₹690/mo', status: 'Active' },
];

export interface ServiceTicket {
  id: string;
  subject: string;
  policyId: string;
  status: 'Resolved' | 'In Progress' | 'Awaiting Docs';
  updated: string;
  note: string;
}

export const DEMO_TICKETS: ServiceTicket[] = [
  { id: 'TKT-2026-8841', subject: 'Update Nominee Address', policyId: 'QC-HLT-552904', status: 'Resolved', updated: '20 Dec 2026', note: 'Endorsement PDF issued and sent to registered email.' },
  { id: 'TKT-2026-9102', subject: 'NCB Certificate Verification', policyId: 'QC-MOT-884120', status: 'In Progress', updated: '24 Dec 2026', note: 'Previous insurer response awaited — SLA 24 hrs.' },
];

export const SURVEYOR_DUTIES = [
  'Inspect and verify physical damage objectively without bias toward insurer or policyholder.',
  'Quantify loss fairly based on policy wording, depreciation schedule, and prevailing workshop rates.',
  'Explain required repair approvals, salvage terms, and missing documentation clearly.',
  'Submit an itemized survey report promptly so claim decisions stay within regulatory timelines.',
  'Maintain confidentiality of all personal, vehicle, and medical records reviewed during assessment.',
];
