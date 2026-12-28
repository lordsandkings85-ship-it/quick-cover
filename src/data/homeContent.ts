import {
  Bike,
  BookMarked,
  BookOpen,
  Building2,
  Calculator,
  Car,
  Eye,
  FileCheck2,
  FileText,
  FolderCheck,
  HeartPulse,
  Home,
  Layers,
  LockKeyhole,
  MousePointerClick,
  Plane,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Explore Insurance — responsive bento category grid                        */
/* -------------------------------------------------------------------------- */

export interface InsuranceCategoryContent {
  id: string;
  title: string;
  description: string;
  benefit: string;
  href: string;
  icon: LucideIcon;
  featured?: boolean;
}

export const INSURANCE_CATEGORIES: InsuranceCategoryContent[] = [
  {
    id: 'car',
    title: 'Car Insurance',
    description: 'Third-party liability, own-damage protection and optional add-ons for private cars.',
    benefit: 'Protection against accidents, theft and third-party liability.',
    href: '#/insurance/car',
    icon: Car,
    featured: true,
  },
  {
    id: 'bike',
    title: 'Bike Insurance',
    description: 'Two-wheeler cover for commuters, scooters and electric bikes.',
    benefit: 'Third-party liability and optional own-damage protection.',
    href: '#/insurance/bike',
    icon: Bike,
  },
  {
    id: 'health',
    title: 'Health Insurance',
    description: 'Individual and family floater plans with hospitalisation and day-care cover.',
    benefit: 'Hospitalisation support with clear waiting periods.',
    href: '#/insurance/health',
    icon: Stethoscope,
  },
  {
    id: 'life',
    title: 'Life Insurance',
    description: 'Term and savings plans designed to protect the people who depend on your income.',
    benefit: 'Long-term financial security for your family.',
    href: '#/insurance/life',
    icon: HeartPulse,
  },
  {
    id: 'travel',
    title: 'Travel Insurance',
    description: 'Domestic and international cover for medical emergencies, delays and baggage.',
    benefit: 'Medical and trip-disruption protection while you travel.',
    href: '#/insurance/travel',
    icon: Plane,
  },
  {
    id: 'home',
    title: 'Home Insurance',
    description: 'Protect your building and belongings against fire, natural calamities and burglary.',
    benefit: 'Cover for your home structure and valuables.',
    href: '#/insurance/home',
    icon: Home,
  },
  {
    id: 'business',
    title: 'Business Insurance',
    description: 'Property, liability, cyber and employee protection built for organisations.',
    benefit: 'Safeguard business assets, people and liabilities.',
    href: '#/insurance/business',
    icon: Building2,
  },
];

/* -------------------------------------------------------------------------- */
/*  Trust indicators — qualitative only, no unverified metrics                */
/* -------------------------------------------------------------------------- */

export interface TrustIndicatorContent {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const TRUST_INDICATORS: TrustIndicatorContent[] = [
  {
    id: 'solutions',
    title: 'Insurance solutions',
    description: 'Seven clear categories covering vehicles, health, life, travel, home and business protection.',
    icon: Layers,
  },
  {
    id: 'support',
    title: 'Customer support',
    description: 'Reach a support desk through the contact form and track every request with a reference number.',
    icon: FileCheck2,
  },
  {
    id: 'digital',
    title: 'Digital assistance',
    description: 'Guided quote forms, calculators and claim-tracking tools designed to work on any screen.',
    icon: MousePointerClick,
  },
  {
    id: 'transparent',
    title: 'Transparent information',
    description: 'Plain-language coverage summaries clearly separate what is included, excluded and estimated.',
    icon: Eye,
  },
];

/* -------------------------------------------------------------------------- */
/*  How QuickCover Works — five steps                                         */
/* -------------------------------------------------------------------------- */

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: 1,
    title: 'Choose your insurance',
    description: 'Pick the category that matches what you want to protect.',
  },
  {
    step: 2,
    title: 'Enter required information',
    description: 'Share the basic details about you, your vehicle, family, home or business.',
  },
  {
    step: 3,
    title: 'Review available options',
    description: 'Compare coverage, add-ons and indicative premiums side by side.',
  },
  {
    step: 4,
    title: 'Complete the proposal and payment process',
    description: 'Submit your details and documents securely for underwriting review and payment.',
  },
  {
    step: 5,
    title: 'Receive policy confirmation from the authorized insurer',
    description: 'A policy becomes active only after the authorised insurer confirms issuance.',
  },
];

/* -------------------------------------------------------------------------- */
/*  Why QuickCover — five features                                            */
/* -------------------------------------------------------------------------- */

export interface WhyFeature {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const WHY_QUICKCOVER_FEATURES: WhyFeature[] = [
  {
    id: 'simple-digital',
    title: 'Simple digital experience',
    description: 'Move from quote to proposal on any device with clear steps and helpful validation.',
    icon: MousePointerClick,
  },
  {
    id: 'clear-information',
    title: 'Clear coverage information',
    description: 'Read coverage, exclusions and waiting periods in plain language before you decide.',
    icon: FileText,
  },
  {
    id: 'customer-assistance',
    title: 'Customer assistance',
    description: 'Reach support through clear channels and follow every request through to closure.',
    icon: FolderCheck,
  },
  {
    id: 'secure-documents',
    title: 'Secure document handling',
    description: 'Collect only the information needed and never ask for payment credentials over chat or email.',
    icon: LockKeyhole,
  },
  {
    id: 'transparent-processes',
    title: 'Transparent processes',
    description: 'Know what is confirmed, what is an estimate and what is still pending at every step.',
    icon: ShieldCheck,
  },
];

/* -------------------------------------------------------------------------- */
/*  Insurance Learning Hub                                                    */
/* -------------------------------------------------------------------------- */

export interface LearningResource {
  id: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  icon: LucideIcon;
}

export const LEARNING_HUB_RESOURCES: LearningResource[] = [
  {
    id: 'guides',
    title: 'Insurance guides',
    description: 'Step-by-step explainers on how insurance works and how to choose cover.',
    href: '#/resources',
    cta: 'Read guides',
    icon: BookOpen,
  },
  {
    id: 'glossary',
    title: 'Insurance glossary',
    description: 'Look up deductibles, waiting periods, NCB, sum insured and other policy terms.',
    href: '#/resources/glossary',
    cta: 'Open glossary',
    icon: BookMarked,
  },
  {
    id: 'calculators',
    title: 'Insurance & financial calculators',
    description: 'Estimate premiums, EMIs, taxes and long-term savings with transparent assumptions.',
    href: '#/calculators',
    cta: 'Use calculators',
    icon: Calculator,
  },
  {
    id: 'coverage',
    title: 'Coverage explanations',
    description: 'See what each product covers, what it excludes and who it is designed for.',
    href: '#/insurance',
    cta: 'Browse insurance',
    icon: ShieldCheck,
  },
  {
    id: 'claims',
    title: 'Claims guidance',
    description: 'Understand the documents and steps you need before submitting a claim.',
    href: '#/claims',
    cta: 'View claims help',
    icon: FileCheck2,
  },
];

/* -------------------------------------------------------------------------- */
/*  Shared FAQs (homepage summary + Help Center page)                         */
/* -------------------------------------------------------------------------- */

export interface GeneralFaq {
  cat: string;
  q: string;
  a: string;
}

export const GENERAL_FAQS: GeneralFaq[] = [
  {
    cat: 'Quotes',
    q: 'Are quotes calculated in this app binding insurer offers?',
    a: 'No. Calculations shown without live insurer API credentials are clearly labelled indicative estimates. Binding premiums and policy issuance require authorised insurer integration.',
  },
  {
    cat: 'Policies',
    q: 'When is a policy officially active?',
    a: 'Only after payment verification succeeds server-side and the authorised insurer confirms binding and issues a policy number.',
  },
  {
    cat: 'Claims',
    q: 'Does submitting a claim guarantee approval?',
    a: 'No. Claims are assessed by authorised claims teams or insurers against policy terms, exclusions, deductibles and required documentation.',
  },
  {
    cat: 'Payments',
    q: 'How are online payments verified?',
    a: 'The backend is designed to verify payment gateway signatures server-side. This public demo does not process real payments or mark a policy active from a browser callback.',
  },
  {
    cat: 'Documents',
    q: 'Does the vehicle registration or PAN checker verify government records?',
    a: 'No. Built-in utilities validate formatting and parse state, RTO or entity codes locally. Official record verification requires authorised registry or API integrations.',
  },
  {
    cat: 'Privacy',
    q: 'What information is stored in my browser?',
    a: 'Quote drafts and portal demo data stay in this browser unless you clear them. Public contact and claim-tracking submissions are sent to the backend API when it is available.',
  },
];
