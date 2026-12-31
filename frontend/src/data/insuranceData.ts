export type ProductTabId =
  | 'car'
  | 'bike'
  | 'health'
  | 'life'
  | 'travel'
  | 'home'
  | 'business'
  | 'renewals';

export interface ProductTab {
  id: ProductTabId;
  label: string;
  badge?: string;
  description: string;
  basePremium: number;
}

/**
 * The seven public quote categories. `renewals` is a separate action flow and
 * is intentionally not shown as a quote-category tab.
 */
export const PRODUCT_TABS: ProductTab[] = [
  {
    id: 'car',
    label: 'Car',
    description: 'Comprehensive, own damage and third-party car cover',
    basePremium: 4299,
  },
  {
    id: 'bike',
    label: 'Bike',
    description: 'Two-wheeler and EV scooter protection',
    basePremium: 714,
  },
  {
    id: 'health',
    label: 'Health',
    description: 'Individual and family floater hospitalization cover',
    basePremium: 640,
  },
  {
    id: 'life',
    label: 'Life',
    description: 'Term life protection for your dependants',
    basePremium: 690,
  },
  {
    id: 'travel',
    label: 'Travel',
    description: 'Domestic and international travel protection',
    basePremium: 225,
  },
  {
    id: 'home',
    label: 'Home',
    description: 'Building and household contents cover',
    basePremium: 150,
  },
  {
    id: 'business',
    label: 'Business',
    description: 'Shop, office, liability and employee cover',
    basePremium: 8950,
  },
];

export const RENEWAL_TAB_META: ProductTab = {
  id: 'renewals',
  label: 'Renewals',
  description: 'Renew an existing policy and check continuity benefits',
  basePremium: 3890,
};

/** Quote category metadata including the renewal action flow. */
export function getProductTabMeta(id: ProductTabId): ProductTab {
  if (id === 'renewals') return RENEWAL_TAB_META;
  return PRODUCT_TABS.find((t) => t.id === id) ?? PRODUCT_TABS[0];
}

export interface NavDropdownItem {
  label: string;
  href: string;
  tag?: string;
  desc: string;
}

export const NAV_MENUS: Record<string, NavDropdownItem[]> = {
  General: [
    { label: 'Car Insurance', href: '#protect', desc: 'Comprehensive, OD & Pay-as-you-Drive' },
    { label: 'Two Wheeler Insurance', href: '#protect', desc: 'Bikes & scooters starting ₹714' },
    { label: 'Commercial Vehicle', href: '#protect', desc: 'Auto, e-Rickshaw, Taxi & Truck' },
    { label: 'Health Insurance', href: '#protect', desc: 'Infinity Wallet, OPD & Super Top-up' },
    { label: 'Home Insurance', href: '#protect', desc: 'Building, fire & burglary protection' },
    { label: 'Travel Insurance', href: '#protect', desc: 'International & Student travel plans' },
    { label: 'Business Insurance', href: '#protect', desc: 'D&O, Marine, Workmen & CPM covers' },
  ],
  Life: [
    { label: 'Term Life Plus', href: '#calculators', tag: 'New', desc: 'Pure protection up to ₹5 Crore' },
    { label: 'Term Life Lite', href: '#calculators', tag: 'New', desc: 'Simple affordable term cover' },
    { label: '1 Crore Term Plan', href: '#calculators', desc: 'Starting at budget monthly rates' },
    { label: 'Term Insurance Calculator', href: '#calculators', desc: 'Estimate your ideal sum assured' },
    { label: 'Retirement & Pension Plans', href: '#calculators', desc: 'Long-term annuity & income planning' },
  ],
  Claims: [
    { label: 'File a Motor Claim', href: '#claims', desc: 'Smartphone self-inspection in minutes' },
    { label: 'File a Health Claim', href: '#claims', desc: 'Cashless pre-auth & reimbursement' },
    { label: 'Track Claim Status', href: '#claims', desc: 'Real-time updates via claim ID' },
    { label: 'Download Policy Copy', href: '#quote', desc: 'Instant digital PDF access' },
    { label: 'Grievance Redressal', href: '#kyc', desc: 'Bima Bharosa & escalation desk' },
  ],
  Renewals: [
    { label: 'Motor Policy Renewal', href: '#quote', desc: 'Keep your NCB intact seamlessly' },
    { label: 'Health Policy Renewal', href: '#quote', desc: 'Port or renew with zero waiting gap' },
    { label: 'Commercial & Travel Renewal', href: '#quote', desc: 'One-click policy continuation' },
    { label: 'Life Policy Renewal', href: '#quote', desc: 'Continue active term protection' },
  ],
  Resources: [
    { label: 'Check Pending Challans', href: '#features', desc: 'Look up unpaid vehicle challans' },
    { label: 'PUC Validity Check', href: '#features', desc: 'Verify emission certificate status' },
    { label: 'EMI & Tax Calculators', href: '#calculators', desc: 'Loan EMI, SIP, Income Tax & 80D' },
    { label: 'Transparency Reports', href: '#transparency', desc: 'Quarterly claims & SLA disclosures' },
    { label: 'CKYC Awareness', href: '#kyc', desc: 'Centralised KYC onboarding guide' },
  ],
};

export interface CatalogItem {
  name: string;
  subtitle?: string;
  tab: ProductTabId;
  badge?: string;
}

export interface CatalogGroup {
  id: string;
  title: string;
  accent: string;
  items: CatalogItem[];
}

export const CATALOG_GROUPS: CatalogGroup[] = [
  {
    id: 'motor',
    title: 'Motor Insurance',
    accent: 'from-amber-50 to-white',
    items: [
      { name: 'Car', subtitle: 'Pay as you Drive', tab: 'car' },
      { name: 'Bike', subtitle: 'Starting ₹714', tab: 'bike' },
      { name: 'OD for Car', subtitle: 'Standalone OD Cover', tab: 'car' },
      { name: 'Rickshaw', subtitle: 'Auto & e-Rickshaws', tab: 'business' },
      { name: 'Taxi / Cab', subtitle: 'Commercial passenger', tab: 'business' },
      { name: 'Truck', subtitle: 'Goods carrier cover', tab: 'business' },
    ],
  },
  {
    id: 'health',
    title: 'Health Insurance',
    accent: 'from-emerald-50 to-white',
    items: [
      { name: 'Health Infinity Wallet', subtitle: 'Unlimited restore', tab: 'health', badge: 'Popular' },
      { name: 'OPD Health Insurance', subtitle: 'Doctor visits & lab', tab: 'health' },
      { name: 'Super Top-up', subtitle: 'Boost existing cover', tab: 'health' },
      { name: 'Arogya Sanjeevani', subtitle: '₹1 Cr SI starting ₹640/m', tab: 'health' },
      { name: 'Port Health Policy', subtitle: 'Keep waiting credits', tab: 'health' },
      { name: 'Employee Health', subtitle: 'Group medical plans', tab: 'health' },
    ],
  },
  {
    id: 'business',
    title: 'Business Insurance',
    accent: 'from-sky-50 to-white',
    items: [
      { name: 'D&O Insurance', subtitle: 'Director liability', tab: 'business' },
      { name: 'Erection All Risk', subtitle: 'Plant installation', tab: 'business' },
      { name: 'Contractors All Risk', subtitle: 'Project protection', tab: 'business' },
      { name: 'Workmen Compensation', subtitle: 'Statutory employee', tab: 'business' },
      { name: 'Marine Cargo', subtitle: 'Transit protection', tab: 'business' },
      { name: 'CPM Insurance', subtitle: 'Plant & machinery', tab: 'business' },
    ],
  },
  {
    id: 'travel-property',
    title: 'Travel & Property',
    accent: 'from-violet-50 to-white',
    items: [
      { name: 'International Travel', subtitle: 'Starting ₹225', tab: 'travel' },
      { name: 'Student Travel', subtitle: 'Up to $1M SI', tab: 'travel' },
      { name: 'Property', subtitle: 'Residential & office', tab: 'home' },
      { name: 'Home', subtitle: 'Starting ₹150/year*', tab: 'home' },
      { name: 'Shop', subtitle: 'Retail stock & fire', tab: 'business' },
      { name: 'Fire', subtitle: 'Standard fire perils', tab: 'business' },
      { name: 'Burglary', subtitle: 'Contents protection', tab: 'home' },
    ],
  },
];

export interface PopularFeature {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  inputLabel: string;
  placeholder: string;
  icon: 'challan' | 'credit' | 'vahan' | 'abha' | 'puc' | 'digilocker' | 'report' | 'fines';
}

export const POPULAR_FEATURES: PopularFeature[] = [
  {
    id: 'challans',
    title: 'Check Pending Challans',
    description: 'List of pending traffic challans on your vehicle',
    actionLabel: 'Check Now',
    inputLabel: 'Vehicle Registration Number',
    placeholder: 'KA04DK8337',
    icon: 'challan',
  },
  {
    id: 'credit',
    title: 'Check Credit Score',
    description: 'Get your simulated credit overview for FREE online',
    actionLabel: 'Check Free',
    inputLabel: 'PAN or Mobile (Demo)',
    placeholder: 'ABCDE1234F',
    icon: 'credit',
  },
  {
    id: 'vahan',
    title: 'VAHAN Owner Details',
    description: 'Check vehicle owner & fuel metadata instantly',
    actionLabel: 'Lookup',
    inputLabel: 'Vehicle Registration Number',
    placeholder: 'MH12DE1433',
    icon: 'vahan',
  },
  {
    id: 'abha',
    title: 'Generate ABHA ID',
    description: 'Download & organize your ABHA health ID steps',
    actionLabel: 'Preview Steps',
    inputLabel: 'Mobile Number (Demo)',
    placeholder: '9876543210',
    icon: 'abha',
  },
  {
    id: 'puc',
    title: 'Check PUC Status',
    description: 'Know your pollution certificate validity online',
    actionLabel: 'Verify PUC',
    inputLabel: 'Vehicle Registration Number',
    placeholder: 'DL01AB1234',
    icon: 'puc',
  },
  {
    id: 'digilocker',
    title: 'DigiLocker Vault',
    description: 'Access RC, DL and policy documents anytime',
    actionLabel: 'Explore',
    inputLabel: 'Document Type',
    placeholder: 'Motor Policy / RC',
    icon: 'digilocker',
  },
  {
    id: 'report',
    title: 'Check Vehicle Report Card',
    description: 'Summary of insurance, PUC & fitness timeline',
    actionLabel: 'View Report',
    inputLabel: 'Vehicle Registration Number',
    placeholder: 'KA04DK8337',
    icon: 'report',
  },
  {
    id: 'fines',
    title: 'Check Traffic Fines',
    description: 'Fines & penalties for different traffic violations',
    actionLabel: 'View Fines',
    inputLabel: 'City / State',
    placeholder: 'Bengaluru',
    icon: 'fines',
  },
];

export type TrustCategory = 'All' | 'Car' | 'Bike' | 'Commercial' | 'Travel' | 'Health';

export interface StatItem {
  value: string;
  label: string;
}

export const TRUST_STATS: Record<TrustCategory, StatItem[]> = {
  All: [
    { value: '10 Cr+', label: 'Policies Sold' },
    { value: '6 Cr+', label: 'Vehicles Insured' },
    { value: '3.8 Cr+', label: 'Lives Insured' },
    { value: '35 L+', label: 'Claims Settled' },
    { value: '₹13,500 Cr+', label: 'Paid in Claims' },
  ],
  Car: [
    { value: '2.4 Cr+', label: 'Car Policies' },
    { value: '12,000+', label: 'Cashless Garages' },
    { value: '96.4%', label: 'Claim Settlement*' },
    { value: '15 Min', label: 'Self Inspection' },
    { value: 'Up to 90%', label: 'NCB Scaler Cap' },
  ],
  Bike: [
    { value: '3.1 Cr+', label: 'Two-Wheelers' },
    { value: '₹714/yr', label: 'Starting Cover' },
    { value: '2 Min', label: 'Instant Renewal' },
    { value: '97.1%', label: 'Claim Approval*' },
    { value: 'Zero', label: 'Paperwork Needed' },
  ],
  Commercial: [
    { value: '50 L+', label: 'Commercial Vehicles' },
    { value: '24×7', label: 'Breakdown Support' },
    { value: '94.8%', label: 'On-Time Settlement*' },
    { value: '600+', label: 'Cities Covered' },
    { value: '₹2,800 Cr+', label: 'Fleet Claims Paid' },
  ],
  Travel: [
    { value: '48 L+', label: 'Trips Protected' },
    { value: '200+', label: 'Countries Covered' },
    { value: '₹225', label: 'Starting Premium' },
    { value: '$1M', label: 'Max Medical SI' },
    { value: 'Instant', label: 'Flight Delay Payout' },
  ],
  Health: [
    { value: '3.8 Cr+', label: 'Lives Covered' },
    { value: '16,500+', label: 'Network Hospitals' },
    { value: '0% GST', label: 'Eligible Plans' },
    { value: '30 Min', label: 'Cashless Pre-Auth' },
    { value: '12+', label: 'Wellness Partners' },
  ],
};

export interface BrandVideo {
  id: string;
  tag: string;
  duration: string;
  title: string;
  summary: string;
}

export const BRAND_VIDEOS: BrandVideo[] = [
  {
    id: 'gff-2026',
    tag: 'Awards 2026',
    duration: '2:18',
    title: 'Leadership Recognized as Fintech Person of the Year | Global Fintech Fest 2026',
    summary: 'Highlights from the 2026 Global Fintech Fest stage covering digital-first claims simplicity and customer trust milestones.',
  },
  {
    id: 'fe-2026',
    tag: 'Industry Honour',
    duration: '1:54',
    title: 'Best Fintech Insurance Company | Financial Express Awards 2026',
    summary: 'How smartphone self-inspection, plain-English policies, and zero-paper workflows raised settlement speeds nationwide.',
  },
  {
    id: 'fe-2025',
    tag: 'Milestone',
    duration: '1:42',
    title: 'Best Fintech Insurance Company | Financial Express Awards 2025',
    summary: 'A look back at scaling digital motor, health, and travel protection past 8 Crore+ customers.',
  },
  {
    id: 'payd',
    tag: 'Product Explainer',
    duration: '1:15',
    title: '"Drive Less Pay Less" — Car Insurance with Pay as You Drive',
    summary: 'See how low-mileage car owners unlock meaningful premium savings while keeping full comprehensive protection active.',
  },
];

export interface ReviewItem {
  name: string;
  city: string;
  category: Exclude<TrustCategory, 'All'>;
  rating: number;
  date: string;
  text: string;
}

export const REVIEWS: ReviewItem[] = [
  {
    name: 'Abhi Patel',
    city: 'Ahmedabad',
    category: 'Car',
    rating: 5,
    date: '17 Jul 2026',
    text: 'My claim experience was smooth, transparent, and hassle-free. The surveyor provided prompt inspection, clear guidance, and seamless coordination throughout the entire process. I truly appreciate the quick claim settlement and customer-focused service from the team.',
  },
  {
    name: 'Sreenivasulu K N',
    city: 'Hyderabad',
    category: 'Car',
    rating: 5,
    date: '29 Jun 2026',
    text: 'Thank you for clearing out the claim on my hatchback and giving timely updates regarding claim progress, vehicle order, and delivery order. Claim process completed in 5 days with minimal out-of-pocket cost.',
  },
  {
    name: 'Kaushal Chandra Tripathi',
    city: 'Lucknow',
    category: 'Car',
    rating: 5,
    date: '29 May 2026',
    text: 'Recently filed a claim for my SUV and the experience was outstanding. The support was quick, smooth, and hassle-free from start to finish. Having used car insurance for years, this was the clearest digital claim flow I have experienced.',
  },
  {
    name: 'Rajaram Kalyanpur',
    city: 'Bengaluru',
    category: 'Car',
    rating: 4,
    date: '25 May 2026',
    text: 'Had a small motor car claim (₹15k) and got seamless coordination. Once the workshop registered the claim, the coordinator contacted me, surveyed, and approved within 24 hours with zero follow-up hassle.',
  },
  {
    name: 'Gargi Mukherjee',
    city: 'Kolkata',
    category: 'Bike',
    rating: 5,
    date: '26 Feb 2026',
    text: 'Using this platform for the last 3 years for my two-wheeler policy. Renewals take less than two minutes, NCB carries forward automatically, and customer support responds promptly every single time.',
  },
  {
    name: 'Ravi Sondarva',
    city: 'Rajkot',
    category: 'Bike',
    rating: 5,
    date: '05 Feb 2026',
    text: 'Lodged a total-loss claim for my motorcycle and received clear guidance with timely payouts. Every document requirement was shared upfront so the settlement finished smoothly and without surprises.',
  },
  {
    name: 'Venkat Raman',
    city: 'Coimbatore',
    category: 'Commercial',
    rating: 5,
    date: '18 Sep 2024',
    text: 'Used the easy commercial motor claim registration for our fleet vehicle. The coordinator explained each milestone clearly and helped us get back on the road quickly with proper GST documentation.',
  },
  {
    name: 'Subasish Mohapatra',
    city: 'Bhubaneswar',
    category: 'Commercial',
    rating: 5,
    date: '12 May 2024',
    text: 'Roadside assistance arrived right on time when our delivery van stalled on the highway. Transparent updates over SMS and WhatsApp made a stressful evening much easier.',
  },
  {
    name: 'Sachin Yelchithaya',
    city: 'Mangaluru',
    category: 'Travel',
    rating: 5,
    date: '14 Apr 2026',
    text: 'Our checked-in baggage was delayed during an international trip. Submitting the claim online took minutes and we received reimbursement for all travelers within a week of returning.',
  },
  {
    name: 'B. Udhay Kumar',
    city: 'Chennai',
    category: 'Travel',
    rating: 5,
    date: '09 Apr 2026',
    text: 'Had a smooth experience processing a flight delay claim and received the payout within 2–3 days with zero paperwork chasing. Great peace of mind for frequent travelers.',
  },
  {
    name: 'Shyam S. Kansal',
    city: 'Jaipur',
    category: 'Health',
    rating: 5,
    date: '30 Jul 2026',
    text: 'Submitted medical bills totaling ₹64,000 for recovery reimbursement. The team verified self-attested invoices swiftly and approved ₹62,398 directly to my bank account within 5 days.',
  },
  {
    name: 'Anandh Kumar',
    city: 'Pune',
    category: 'Health',
    rating: 5,
    date: '18 Sep 2026',
    text: 'Hospital admissions are stressful enough without fighting your insurer. My father’s cashless approval went through cleanly — no delays, no escalations, and clear app notifications at every stage.',
  },
];

export interface NewsItem {
  id: string;
  outlet: string;
  category: 'General' | 'Life';
  date: string;
  headline: string;
  excerpt: string;
}

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'forbes',
    outlet: 'Forbes India',
    category: 'General',
    date: 'Nov 2026',
    headline: 'How mobile-first underwriting is reshaping motor & health insurance claims',
    excerpt: 'By turning smartphone videos into instant inspection dossiers and replacing dense legal jargon with plain language, digital insurers are cutting turnaround times drastically.',
  },
  {
    id: 'bt',
    outlet: 'Business Today',
    category: 'General',
    date: 'Oct 2026',
    headline: 'NCB Scaler & Pay-as-you-Drive gain traction among urban car owners',
    excerpt: 'Hybrid workers driving under 10,000 km annually are increasingly shifting to usage-based own-damage covers with higher No Claim Bonus caps.',
  },
  {
    id: 'cnbc',
    outlet: 'CNBC TV18',
    category: 'General',
    date: 'Sep 2026',
    headline: 'Zero-paper hospital pre-auth sets new benchmark for cashless health cover',
    excerpt: 'Expanded hospital networks and standardized digital billing are helping policyholders receive pre-authorization approvals in under 30 minutes.',
  },
  {
    id: 'et',
    outlet: 'Economic Times',
    category: 'Life',
    date: 'Dec 2026',
    headline: 'Simplified term life products draw first-time buyers under 30',
    excerpt: 'Streamlined underwriting and clear 1-Crore starter calculators are driving younger earners to lock in long-term protection earlier.',
  },
  {
    id: 'mint',
    outlet: 'Live Mint',
    category: 'Life',
    date: 'Oct 2026',
    headline: 'Why transparent claim disclosures matter when choosing a term insurer',
    excerpt: 'Quarterly transparency reports showing actual turnaround windows and settlement reasons help families make better-informed protection choices.',
  },
  {
    id: 'mc',
    outlet: 'Moneycontrol',
    category: 'Life',
    date: 'Aug 2026',
    headline: 'Balancing protection and retirement planning with modern annuity options',
    excerpt: 'Financial planners highlight using dedicated term cover alongside disciplined SIP or pension investments for predictable retirement cash flows.',
  },
];

export const PRESS_OUTLETS = [
  'Forbes',
  'Business Today',
  'CNBC TV18',
  'Economic Times',
  'Moneycontrol',
  'Live Mint',
  'Business Outlook',
  'Business Standard',
  'India TV',
  'People Matters',
];

export interface TransparencyReport {
  num: number;
  quarter: string;
  highlight: string;
  motorSettlement: string;
  healthSettlement: string;
  medianResponse: string;
  keyNote: string;
}

export const TRANSPARENCY_REPORTS: TransparencyReport[] = [
  {
    num: 14,
    quarter: 'Q3 FY26',
    highlight: '96.4% Motor Claim Approval • 28 min median response',
    motorSettlement: '96.4%',
    healthSettlement: '96.2%',
    medianResponse: '28 min',
    keyNote: 'Expanded smartphone self-inspection coverage to 92% of minor motor repair claims.',
  },
  {
    num: 13,
    quarter: 'Q2 FY26',
    highlight: '95.9% Cashless Turnaround • Plain-English policy audit',
    motorSettlement: '95.9%',
    healthSettlement: '95.7%',
    medianResponse: '31 min',
    keyNote: 'Completed readability review cutting average policy schedule length by 35%.',
  },
  {
    num: 12,
    quarter: 'Q1 FY26',
    highlight: '96.1% Health Settlement • Expanded 16K+ hospitals',
    motorSettlement: '95.8%',
    healthSettlement: '96.1%',
    medianResponse: '29 min',
    keyNote: 'Added 1,200+ cashless network hospitals across Tier-2 and Tier-3 cities.',
  },
  {
    num: 11,
    quarter: 'Q4 FY25',
    highlight: '95.6% Digital KYC completion in under 90 seconds',
    motorSettlement: '95.6%',
    healthSettlement: '95.4%',
    medianResponse: '34 min',
    keyNote: 'Introduced one-tap CKYC retrieval reducing onboarding drop-offs.',
  },
  {
    num: 10,
    quarter: 'Q3 FY25',
    highlight: 'Zero paper claim workflow across 600+ cities',
    motorSettlement: '95.3%',
    healthSettlement: '95.1%',
    medianResponse: '36 min',
    keyNote: 'Replaced physical claim forms with encrypted upload flows.',
  },
  {
    num: 9,
    quarter: 'Q2 FY25',
    highlight: '4.7/5 CSAT across 255K+ verified policy reviews',
    motorSettlement: '95.1%',
    healthSettlement: '94.9%',
    medianResponse: '38 min',
    keyNote: 'Published full breakdown of top 5 claim rejection causes for customer clarity.',
  },
  {
    num: 8,
    quarter: 'Q1 FY25',
    highlight: 'Automated flight-delay alerts & instant travel payouts',
    motorSettlement: '94.8%',
    healthSettlement: '94.6%',
    medianResponse: '41 min',
    keyNote: 'Pilot launched automatic SMS notifications when insured flights exceed delay threshold.',
  },
  {
    num: 7,
    quarter: 'Q4 FY24',
    highlight: 'EV battery & charger add-on cover transparency rollout',
    motorSettlement: '94.5%',
    healthSettlement: '94.3%',
    medianResponse: '44 min',
    keyNote: 'Added clear coverage tables for home chargers and battery thermal incidents.',
  },
];

export type InteractiveCalcId = 'emi' | 'term' | 'tax80d' | 'income' | 'sip' | 'fd' | 'bmi';

export interface CalcDirectoryGroup {
  title: string;
  items: { label: string; calcTarget?: InteractiveCalcId }[];
}

export const CALCULATOR_DIRECTORY: CalcDirectoryGroup[] = [
  {
    title: 'Financial Calculators',
    items: [
      { label: 'Term Insurance Calculator', calcTarget: 'term' },
      { label: 'Car Loan EMI Calculator', calcTarget: 'emi' },
      { label: 'Bike Loan EMI Calculator', calcTarget: 'emi' },
      { label: 'Home Loan EMI Calculator', calcTarget: 'emi' },
      { label: 'Personal Loan EMI Calculator', calcTarget: 'emi' },
      { label: 'EMI Calculator', calcTarget: 'emi' },
    ],
  },
  {
    title: 'Tax-related Calculators',
    items: [
      { label: 'Income Tax Calculator', calcTarget: 'income' },
      { label: '80D Deduction Calculator', calcTarget: 'tax80d' },
      { label: 'HRA Exemption Calculator', calcTarget: 'income' },
      { label: 'EPF Calculator', calcTarget: 'fd' },
      { label: 'PPF Calculator', calcTarget: 'fd' },
    ],
  },
  {
    title: 'Investment Calculators',
    items: [
      { label: 'SIP Calculator', calcTarget: 'sip' },
      { label: 'SWP Calculator', calcTarget: 'sip' },
      { label: 'FD Calculator', calcTarget: 'fd' },
      { label: 'RD Calculator', calcTarget: 'fd' },
      { label: 'Lumpsum Calculator', calcTarget: 'sip' },
      { label: 'IRR Calculator', calcTarget: 'sip' },
      { label: 'NSC Calculator', calcTarget: 'fd' },
      { label: 'Simple Interest Calculator', calcTarget: 'fd' },
      { label: 'Compound Interest Calculator', calcTarget: 'fd' },
    ],
  },
  {
    title: 'Health & Fitness Calculators',
    items: [
      { label: 'BMI Calculator', calcTarget: 'bmi' },
      { label: 'Carbohydrate Calculator', calcTarget: 'bmi' },
      { label: 'Human Life Value Calculator', calcTarget: 'term' },
      { label: 'Ovulation Calculator', calcTarget: 'bmi' },
    ],
  },
  {
    title: 'Retirement Planning Calculators',
    items: [
      { label: 'Retirement Calculator', calcTarget: 'sip' },
      { label: 'ULIP Calculator', calcTarget: 'sip' },
      { label: 'Gratuity Calculator', calcTarget: 'income' },
      { label: 'Annuity Calculator', calcTarget: 'fd' },
    ],
  },
  {
    title: 'Government Schemes Calculators',
    items: [
      { label: 'SSY Calculator', calcTarget: 'fd' },
      { label: 'KVP Calculator', calcTarget: 'fd' },
      { label: 'APY Calculator', calcTarget: 'sip' },
    ],
  },
  {
    title: 'Productivity Tools',
    items: [
      { label: 'Rent Receipt Generator', calcTarget: 'income' },
      { label: 'Invoice Generator' },
      { label: 'Language Translator' },
      { label: 'PDF to PNG Converter' },
      { label: 'PDF to JPG Converter' },
      { label: 'PDF to Word Converter' },
      { label: 'PDF to Excel Converter' },
      { label: 'PDF to PPT Converter' },
    ],
  },
];

export const FOOTER_GUIDE_GROUPS: { title: string; links: string[] }[] = [
  {
    title: 'Four Wheeler Guides',
    links: [
      'Maruti Suzuki Car Insurance',
      'CNG Car Insurance',
      'Add-On Cover for Electric Car',
      'Consumables in Car Insurance',
      'Engine Protection Cover',
      'Key & Lock Replacement Cover',
      'Comprehensive vs Third-Party',
      'How to Claim Car Insurance',
      'How to Transfer Car Insurance',
      'Zero Dep Car Insurance',
      'Car Insurance Calculator',
      'New Car Insurance',
      'Old Car Insurance',
      'Renew Expired Car Insurance',
      'Bumper to Bumper Cover',
      'Return to Invoice (RTI)',
      'IDV in Car Insurance',
      'NCB in Car Insurance',
      'Car Insurance Add-ons',
    ],
  },
  {
    title: 'Two Wheeler Guides',
    links: [
      'Hero Splendor Bike Insurance',
      'Bike Insurance Renewal',
      'Comprehensive vs Third-Party Bike',
      'Bike Insurance Calculator',
      'Transfer Bike Insurance Policy',
      'Low Seat Height Bikes',
      'Top 400 cc Bikes in India',
      'Honda Activa Insurance',
      'Zero Dep Bike Insurance',
      'Renew Expired Bike Insurance',
      'New Bike Insurance',
      'Old Bike Insurance',
      'IDV in Bike Insurance',
      'NCB in Bike Insurance',
      'Bike Insurance Add-ons',
    ],
  },
  {
    title: 'Motor Guides',
    links: [
      'Motor Insurance',
      'Types of Motor Insurance',
      'Comprehensive vs Zero Dep',
      'Vehicle RC Renewal',
      'Bus Insurance',
      'Commercial Van Insurance',
      'Trailer Insurance',
      'Excavator Insurance',
      'Passenger Carrying Vehicle',
      'Goods Carrying Vehicle',
      'Heavy Vehicle Insurance',
      'Commercial Third Party',
      'PUC Certificate Online',
      'Traffic Fines Guide',
    ],
  },
  {
    title: 'Health Guides',
    links: [
      'Deductible in Health Insurance',
      'Individual Health Insurance',
      'Arogya Sanjeevani Policy',
      'Copay in Health Insurance',
      'Sum Insured Guide',
      'Pre-Post Hospitalization',
      'Cumulative Bonus',
      'No Room Rent Capping',
      'Consumables Cover',
      'Government Health Schemes',
      'What is ABHA Health Card',
      'How to Download ABHA Card',
      '80D Calculator',
      'PED Cover in Health',
      'Health Insurance Tax Benefits',
      'Waiting Period Guide',
    ],
  },
  {
    title: 'Travel Guides',
    links: [
      'Travel Insurance for Bali',
      'Travel Insurance for Dubai',
      'Travel Insurance for Thailand',
      'Thailand Visa for Indians',
      'Reasons for Visa Rejection',
      'Budget European Destinations',
      'Airports in Dubai',
      'Visa Free Countries',
      'e-Visa Countries for Indians',
      'Visa on Arrival Countries',
      'Schengen Visa from India',
      'Passport Free Countries',
      'Indian Passport Ranking',
      'International Driving License',
    ],
  },
  {
    title: 'Business Guides',
    links: [
      'Insurance for Businesses',
      'Management Liability Insurance',
      'Marine Cargo Insurance',
      'Plate Glass Insurance',
      'Sign Board Insurance',
      'Franchise Business Ideas',
      'Dealership Business Ideas',
      'D&O Liability Insurance',
      'Erection All Risk Insurance',
      'Fidelity Insurance',
      'General Liability Insurance',
      'Machinery Breakdown Insurance',
    ],
  },
  {
    title: 'Property Guides',
    links: [
      'Property Insurance',
      'Bharat Sookshma Udyam Suraksha',
      'Bharat Laghu Udyam Suraksha',
      'Burglary Insurance',
      'Fire Insurance',
      'Office Insurance',
      'Shop Insurance',
      'Home Loan EMI Calculator',
      'What is RERA',
      'Tenant Verification Guides',
    ],
  },
  {
    title: 'General Guides',
    links: [
      'Sukanya Samriddhi Balance',
      'New Tax Regime Exemptions',
      'Aadhaar Download Guide',
      'Best Time to Visit Sri Lanka',
      'Dubai Work Visa Guide',
      'Age & Health Premiums',
      'Link Aadhaar with DigiLocker',
      'Link PAN with DigiLocker',
      'Link DL with DigiLocker',
      'Car Modification Rules',
      'Engine Braking Explained',
    ],
  },
];
