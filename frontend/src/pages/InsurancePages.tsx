import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  FileCheck2,
  HeartPulse,
  HelpCircle,
  Home as HomeIcon,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  PRODUCT_DETAILS,
  PRODUCT_SLUG_LIST,
  type ProductSlug,
} from '../data/productCatalogDetails';
import {
  CLAIM_PROCESS_STEPS,
  PRODUCT_PAGE_EXTRAS,
} from '../data/productPageExtras';
import { GENERAL_FAQS, INSURANCE_CATEGORIES } from '../data/homeContent';
import type { QuoteRequest } from '../lib/types';
import type { PageRoute } from '../components/AppShell';
import { PageHero } from '../components/PageHeader';
import {
  Accordion,
  Alert,
  BentoCard,
  Button,
  ComparisonTable,
  CoverageCard,
  CTASection,
  FormField,
  InsuranceProductCard,
  OutlineButton,
  PrimaryButton,
  Reveal,
  SectionHeading,
  SelectInput,
  TextInput,
  type ComparisonColumn,
  type ComparisonRow,
} from '../components/ui';

/* -------------------------------------------------------------------------- */
/*  Overview page data                                                        */
/* -------------------------------------------------------------------------- */

const OVERVIEW_COLUMNS: ComparisonColumn[] = [
  { id: 'car', label: 'Car' },
  { id: 'bike', label: 'Bike' },
  { id: 'health', label: 'Health' },
  { id: 'life', label: 'Life' },
  { id: 'travel', label: 'Travel' },
  { id: 'home', label: 'Home' },
  { id: 'business', label: 'Business' },
];

const OVERVIEW_ROWS: ComparisonRow[] = [
  {
    feature: 'Primary protection',
    values: {
      car: 'Own car damage + third-party liability',
      bike: 'Two-wheeler damage + third-party liability',
      health: 'Hospitalisation & day-care costs',
      life: 'Death benefit for nominated family',
      travel: 'Medical emergencies & trip disruption',
      home: 'Building structure & household contents',
      business: 'Assets, liability & workforce risks',
    },
  },
  {
    feature: 'Typical policy period',
    values: {
      car: '1 year',
      bike: '1 year (multi-year options may exist)',
      health: '1 year, renewable',
      life: 'Long-term, e.g. 10–40 years',
      travel: 'Per trip or annual multi-trip',
      home: '1 year (long-term options may exist)',
      business: '1 year, renewable',
    },
  },
  {
    feature: 'Common optional add-ons',
    values: {
      car: 'Zero Depreciation, Engine Cover, RTI, RSA',
      bike: 'Zero Depreciation, RSA, RTI',
      health: 'Critical illness, OPD, consumables',
      life: 'Critical illness, accidental death, waiver',
      travel: 'Adventure sports, trip cancellation extensions',
      home: 'Valuables, portable electronics, loss of rent',
      business: 'Business interruption, cyber, D&O, fidelity',
    },
  },
  {
    feature: 'Usually suited for',
    values: {
      car: 'Private car owners',
      bike: 'Scooter, motorcycle & EV riders',
      health: 'Individuals, couples, families & seniors',
      life: 'Income earners with dependants or loans',
      travel: 'Domestic & international travellers',
      home: 'Owners, tenants & landlords',
      business: 'Shops, offices, SMEs & enterprises',
    },
  },
];

const COVERAGE_EXPLAINERS = [
  {
    title: 'Sum insured / IDV',
    description: 'The maximum amount an insurer may pay for a covered loss. For vehicles this is called Insured Declared Value (IDV); for health it is the annual sum insured.',
  },
  {
    title: 'Exclusions',
    description: 'Situations or losses the policy does not cover, such as wear and tear, undisclosed conditions or driving without a valid licence.',
  },
  {
    title: 'Waiting periods & deductibles',
    description: 'Waiting periods delay cover for specified illnesses; deductibles are fixed amounts or percentages you pay before the insurer’s share begins.',
  },
  {
    title: 'Add-ons & riders',
    description: 'Optional paid extensions that widen a base policy, such as Zero Depreciation for vehicles or critical illness riders for life and health plans.',
  },
];

const OVERVIEW_FAQS = [
  {
    cat: 'Choosing a plan',
    q: 'How do I choose between third-party and comprehensive motor cover?',
    a: 'Third-party cover meets the legal minimum and pays for injury or damage you cause to others. Comprehensive adds protection for your own vehicle against accidents, theft, fire and listed natural calamities.',
  },
  {
    cat: 'Choosing a plan',
    q: 'Is employer health cover enough?',
    a: 'Employer cover can be a useful base but usually ends when you leave the job. A personal health policy or super top-up helps maintain continuous protection and waiting-period credits.',
  },
  ...GENERAL_FAQS.map((f) => ({ cat: f.cat, q: f.q, a: f.a })),
];

/* -------------------------------------------------------------------------- */
/*  Insurance overview page                                                   */
/* -------------------------------------------------------------------------- */

export function InsuranceOverviewPage({ onNavigate }: { onNavigate: (r: PageRoute) => void }) {
  return (
    <div className="pb-4">
      <PageHero
        eyebrow="Insurance overview"
        title="Insurance built around what matters to you"
        description="Explore seven clear categories, compare what each product typically covers and understand the exclusions before requesting an indicative estimate."
        badge="7 categories"
        breadcrumbs={[
          { label: 'Home', href: '#/' },
          { label: 'Insurance' },
        ]}
      >
        <PrimaryButton onClick={() => onNavigate('contact')} rightIcon={<ArrowRight className="h-4 w-4" />}>
          Contact Support
        </PrimaryButton>
      </PageHero>

      <div className="w-full space-y-16 px-4 py-12 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-16">
        {/* Category grid */}
        <section aria-labelledby="all-insurance-heading">
          <SectionHeading
            id="all-insurance-heading"
            eyebrow="All categories"
            title="Find the right protection"
            description="Every category page explains coverage, exclusions, eligibility and claim steps in plain language."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {INSURANCE_CATEGORIES.map((category, index) => (
              <Reveal key={category.id} delay={Math.min(index * 0.04, 0.2)} className="h-full">
                <InsuranceProductCard
                  title={category.title}
                  description={category.description}
                  benefit={category.benefit}
                  icon={category.icon}
                  href={category.href}
                  ctaLabel="View cover details"
                />
              </Reveal>
            ))}
            <Reveal delay={0.24} className="h-full">
              <InsuranceProductCard
                title="Motor Insurance"
                description="Compare private car, two-wheeler and commercial vehicle rules in one place."
                benefit="Understand third-party liability vs own-damage protection."
                icon={ShieldCheck}
                href="#/insurance/motor"
                ctaLabel="Compare motor cover"
                className="border-primary/40 bg-primary-soft/60"
              />
            </Reveal>
          </div>
        </section>

        {/* Product comparison */}
        <section aria-labelledby="compare-heading">
          <SectionHeading
            id="compare-heading"
            eyebrow="Product comparison"
            title="Compare insurance categories side by side"
            description="A quick summary of what each product is designed to protect. Exact benefits, limits and conditions are always set by the authorised insurer’s policy wording."
          />
          <ComparisonTable
            columns={OVERVIEW_COLUMNS}
            rows={OVERVIEW_ROWS}
            featureLabel="What you are comparing"
            caption="Comparison of car, bike, health, life, travel, home and business insurance categories"
          />
        </section>

        {/* Coverage explanations */}
        <section aria-labelledby="coverage-explained-heading">
          <SectionHeading
            id="coverage-explained-heading"
            eyebrow="Coverage explained"
            title="Four terms that explain most policy decisions"
            description="Knowing these basics makes it easier to compare quotes without being misled by headline premiums."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {COVERAGE_EXPLAINERS.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05} className="h-full">
                <BentoCard className="h-full" padding="md">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                    <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-bold text-heading">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-body">{item.description}</p>
                </BentoCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section aria-labelledby="insurance-faq-heading">
          <SectionHeading
            id="insurance-faq-heading"
            eyebrow="FAQs"
            title="Insurance questions, answered"
            description="Common questions about choosing cover, claims and estimates. Visit the Help Center for the full list."
          />
          <div className="mx-auto max-w-3xl">
            <Accordion
              items={OVERVIEW_FAQS.map((faq, index) => ({
                id: `insurance-faq-${index}`,
                question: faq.q,
                answer: faq.a,
                category: faq.cat,
              }))}
              defaultOpenIds={['insurance-faq-0']}
            />
          </div>
        </section>

        {/* Contact assistance */}
        <CTASection
          eyebrow="Need a hand?"
          title="Not sure which cover fits your situation?"
          description="Our support form routes your question to the right desk and creates a reference number so you can follow up."
          primaryAction={{ label: 'Contact Support', onClick: () => onNavigate('contact') }}
          secondaryAction={{ label: 'Visit Help Center', onClick: () => onNavigate('faq') }}
          tone="light"
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Product quote form — RHF + Zod, product-specific fields                   */
/* -------------------------------------------------------------------------- */

interface FieldConfig {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'select';
  options?: { value: string; label: string }[];
  placeholder?: string;
  hint?: string;
  full?: boolean;
}

const YES_NO_POLICY = [
  { value: 'Active', label: 'Active policy' },
  { value: 'Expired', label: 'Expired / lapsed' },
  { value: 'New', label: 'New purchase — no previous policy' },
];

const CLAIM_HISTORY = [
  { value: 'None', label: 'No claims in the last policy year' },
  { value: 'One or more', label: 'One or more claims' },
];

const PRODUCT_FORM_FIELDS: Record<ProductSlug, FieldConfig[]> = {
  motor: [
    { name: 'registrationNo', label: 'Registration number', placeholder: 'KA04DK8337' },
    { name: 'make', label: 'Make', placeholder: 'Maruti Suzuki' },
    { name: 'year', label: 'Year of manufacture', type: 'number', placeholder: '2021' },
  ],
  car: [
    { name: 'registrationNo', label: 'Registration number', placeholder: 'KA04DK8337', hint: 'Format: state code, RTO code, series and number.' },
    { name: 'make', label: 'Make', placeholder: 'Maruti Suzuki' },
    { name: 'model', label: 'Model', placeholder: 'Baleno' },
    { name: 'year', label: 'Year of manufacture', type: 'number', placeholder: '2021' },
    { name: 'fuel', label: 'Fuel type', type: 'select', options: [
      { value: 'Petrol', label: 'Petrol' },
      { value: 'Diesel', label: 'Diesel' },
      { value: 'CNG', label: 'CNG / LPG' },
      { value: 'Electric', label: 'Electric' },
      { value: 'Hybrid', label: 'Hybrid' },
    ] },
    { name: 'registrationCity', label: 'Registration city', placeholder: 'Bengaluru' },
    { name: 'previousPolicy', label: 'Previous policy status', type: 'select', options: YES_NO_POLICY },
    { name: 'previousClaims', label: 'Previous claim history', type: 'select', options: CLAIM_HISTORY },
  ],
  bike: [
    { name: 'registrationNo', label: 'Registration number', placeholder: 'KA01AB1234' },
    { name: 'manufacturer', label: 'Manufacturer', placeholder: 'Honda' },
    { name: 'model', label: 'Model', placeholder: 'Activa 6G' },
    { name: 'year', label: 'Year of manufacture', type: 'number', placeholder: '2022' },
    { name: 'fuel', label: 'Fuel type', type: 'select', options: [
      { value: 'Petrol', label: 'Petrol' },
      { value: 'Electric', label: 'Electric' },
    ] },
    { name: 'previousPolicy', label: 'Previous policy status', type: 'select', options: YES_NO_POLICY },
  ],
  health: [
    { name: 'age', label: 'Age of oldest member (years)', type: 'number', placeholder: '32' },
    { name: 'members', label: 'Number of members', type: 'number', placeholder: '2' },
    { name: 'relationship', label: 'Relationship', type: 'select', options: [
      { value: 'Self', label: 'Self only' },
      { value: 'Self + Spouse', label: 'Self + Spouse' },
      { value: 'Self + Spouse + Children', label: 'Self + Spouse + Children' },
      { value: 'Self + Parents', label: 'Self + Parents' },
      { value: 'Family (multiple relationships)', label: 'Family (multiple relationships)' },
    ] },
    { name: 'city', label: 'City', placeholder: 'Bengaluru' },
    { name: 'sumInsured', label: 'Desired sum insured (₹ lakh)', type: 'number', placeholder: '10' },
    { name: 'existingCover', label: 'Existing cover', type: 'select', options: [
      { value: 'None', label: 'None' },
      { value: 'Employer cover', label: 'Employer cover only' },
      { value: 'Personal policy', label: 'Personal policy' },
      { value: 'Employer + personal', label: 'Employer + personal' },
    ] },
    { name: 'medicalDisclosure', label: 'Medical disclosures', type: 'select', options: [
      { value: 'None', label: 'No known conditions' },
      { value: 'Declared — details available', label: 'Known condition(s) — will disclose to insurer' },
      { value: 'Unsure', label: 'Unsure — need guidance' },
    ], hint: 'This estimate does not replace the insurer’s medical questionnaire.', full: true },
  ],
  life: [
    { name: 'age', label: 'Age (years)', type: 'number', placeholder: '30' },
    { name: 'annualIncome', label: 'Annual income (₹)', type: 'number', placeholder: '1200000' },
    { name: 'occupation', label: 'Occupation', type: 'select', options: [
      { value: 'Salaried', label: 'Salaried' },
      { value: 'Self-employed / business', label: 'Self-employed / business' },
      { value: 'Professional', label: 'Doctor / lawyer / CA / consultant' },
      { value: 'Homemaker', label: 'Homemaker' },
      { value: 'Student', label: 'Student' },
    ] },
    { name: 'desiredCover', label: 'Desired cover (₹ lakh)', type: 'number', placeholder: '100' },
    { name: 'policyDuration', label: 'Policy duration (years)', type: 'number', placeholder: '30' },
    { name: 'tobacco', label: 'Tobacco / nicotine usage', type: 'select', options: [
      { value: 'No', label: 'No' },
      { value: 'Yes', label: 'Yes' },
    ] },
  ],
  travel: [
    { name: 'destination', label: 'Destination', type: 'select', options: [
      { value: 'Domestic (India)', label: 'Domestic (India)' },
      { value: 'Asia (Excl. Japan)', label: 'Asia (excluding Japan)' },
      { value: 'UAE / Middle East', label: 'UAE / Middle East' },
      { value: 'Europe / Schengen', label: 'Europe / Schengen' },
      { value: 'USA & Canada', label: 'USA & Canada' },
      { value: 'Worldwide Student Cover', label: 'Worldwide student cover' },
    ] },
    { name: 'tripType', label: 'Trip type', type: 'select', options: [
      { value: 'International', label: 'International' },
      { value: 'Domestic', label: 'Domestic' },
      { value: 'Student', label: 'Student' },
    ] },
    { name: 'startDate', label: 'Trip start date', type: 'date' },
    { name: 'endDate', label: 'Trip end date', type: 'date' },
    { name: 'travellers', label: 'Number of travellers', type: 'number', placeholder: '1' },
    { name: 'travellerAges', label: 'Traveller ages', placeholder: '30, 28', hint: 'Comma-separated ages, e.g. 30, 28.' },
  ],
  home: [
    { name: 'propertyType', label: 'Property type', type: 'select', options: [
      { value: 'Apartment', label: 'Apartment / flat' },
      { value: 'Independent house', label: 'Independent house' },
      { value: 'Rented accommodation', label: 'Rented accommodation (contents)' },
    ] },
    { name: 'city', label: 'City', placeholder: 'Bengaluru' },
    { name: 'propertyValue', label: 'Building value (₹ lakh)', type: 'number', placeholder: '50', hint: 'Use reconstruction cost, not land value.' },
    { name: 'contentsValue', label: 'Contents value (₹ lakh)', type: 'number', placeholder: '10' },
  ],
  business: [
    { name: 'businessType', label: 'Business type', type: 'select', options: [
      { value: 'Retail shop / office', label: 'Retail shop / office' },
      { value: 'Restaurant / hospitality', label: 'Restaurant / hospitality' },
      { value: 'Manufacturing / warehouse', label: 'Manufacturing / warehouse' },
      { value: 'IT / professional services', label: 'IT / professional services' },
      { value: 'Logistics / transport', label: 'Logistics / transport' },
      { value: 'Other', label: 'Other' },
    ] },
    { name: 'turnover', label: 'Annual turnover (₹ lakh)', type: 'number', placeholder: '50' },
    { name: 'employees', label: 'Number of employees', type: 'number', placeholder: '5' },
    { name: 'coverageNeed', label: 'Primary cover needed', type: 'select', options: [
      { value: 'Property + liability', label: 'Property + liability' },
      { value: 'Professional indemnity', label: 'Professional indemnity' },
      { value: 'Cyber cover', label: 'Cyber cover' },
      { value: 'Workers compensation', label: 'Workers compensation' },
      { value: 'Multiple covers', label: 'Multiple covers' },
    ] },
  ],
};

const TODAY = new Date();
const DEFAULT_VALUES: Record<ProductSlug, Record<string, string>> = {
  motor: { registrationNo: '', make: '', year: '2021', mobile: '' },
  car: {
    registrationNo: '',
    make: '',
    model: '',
    year: '2021',
    fuel: 'Petrol',
    registrationCity: '',
    previousPolicy: 'Active',
    previousClaims: 'None',
    mobile: '',
  },
  bike: {
    registrationNo: '',
    manufacturer: '',
    model: '',
    year: '2022',
    fuel: 'Petrol',
    previousPolicy: 'Active',
    mobile: '',
  },
  health: {
    age: '32',
    members: '2',
    relationship: 'Self + Spouse',
    city: '',
    sumInsured: '10',
    existingCover: 'Employer cover',
    medicalDisclosure: 'None',
    mobile: '',
  },
  life: {
    age: '30',
    annualIncome: '1200000',
    occupation: 'Salaried',
    desiredCover: '100',
    policyDuration: '30',
    tobacco: 'No',
    mobile: '',
  },
  travel: {
    destination: 'Asia (Excl. Japan)',
    tripType: 'International',
    startDate: new Date(TODAY.getTime() + 7 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(TODAY.getTime() + 14 * 86400000).toISOString().slice(0, 10),
    travellers: '1',
    travellerAges: '30',
    mobile: '',
  },
  home: {
    propertyType: 'Apartment',
    city: '',
    propertyValue: '50',
    contentsValue: '10',
    mobile: '',
  },
  business: {
    businessType: 'Retail shop / office',
    turnover: '50',
    employees: '5',
    coverageNeed: 'Property + liability',
    mobile: '',
  },
};

const MOBILE_RE = /^[6-9]\d{9}$/;
const NAME_RE = /^[A-Za-z][A-Za-z .&'-]{1,59}$/;
const REG_RE = /^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{4}$/;

function requiredText(label: string, min = 2) {
  return z.string().trim().min(min, `${label} is required`);
}

function numberInRange(label: string, min: number, max: number) {
  return z.string().trim().refine((v) => {
    const n = Number(v);
    return v !== '' && Number.isFinite(n) && n >= min && n <= max;
  }, `${label} must be between ${min} and ${max}.`);
}

function buildProductSchema(slug: ProductSlug) {
  const mobile = z
    .string()
    .trim()
    .regex(MOBILE_RE, 'Enter a valid 10-digit Indian mobile number starting with 6–9.');

  switch (slug) {
    case 'motor':
      return z.object({
        registrationNo: z.string().trim().toUpperCase().regex(REG_RE, 'Enter a valid registration number, e.g. KA04DK8337.'),
        make: z.string().trim().min(2, 'Make is required.'),
        year: numberInRange('Year', 1990, TODAY.getFullYear() + 1),
        mobile,
      });
    case 'car':
      return z.object({
        registrationNo: z.string().trim().toUpperCase().regex(REG_RE, 'Enter a valid registration number, e.g. KA04DK8337.'),
        make: z.string().trim().regex(NAME_RE, 'Enter a valid vehicle make.'),
        model: z.string().trim().regex(NAME_RE, 'Enter a valid vehicle model.'),
        year: numberInRange('Year', 1990, TODAY.getFullYear() + 1),
        fuel: requiredText('Fuel type', 1),
        registrationCity: requiredText('Registration city'),
        previousPolicy: requiredText('Previous policy status', 1),
        previousClaims: requiredText('Previous claim history', 1),
        mobile,
      });
    case 'bike':
      return z.object({
        registrationNo: z.string().trim().toUpperCase().regex(REG_RE, 'Enter a valid registration number, e.g. KA01AB1234.'),
        manufacturer: z.string().trim().regex(NAME_RE, 'Enter a valid manufacturer.'),
        model: z.string().trim().min(1, 'Model is required.').max(60, 'Model name is too long.'),
        year: numberInRange('Year', 1990, TODAY.getFullYear() + 1),
        fuel: requiredText('Fuel type', 1),
        previousPolicy: requiredText('Previous policy status', 1),
        mobile,
      });
    case 'health':
      return z.object({
        age: numberInRange('Age', 18, 100),
        members: numberInRange('Number of members', 1, 15),
        relationship: requiredText('Relationship', 1),
        city: requiredText('City'),
        sumInsured: numberInRange('Sum insured', 1, 100),
        existingCover: requiredText('Existing cover', 1),
        medicalDisclosure: requiredText('Medical disclosure', 1),
        mobile,
      });
    case 'life':
      return z.object({
        age: numberInRange('Age', 18, 65),
        annualIncome: numberInRange('Annual income', 100000, 1000000000),
        occupation: requiredText('Occupation', 1),
        desiredCover: numberInRange('Desired cover', 25, 500),
        policyDuration: numberInRange('Policy duration', 10, 40),
        tobacco: requiredText('Tobacco usage', 1),
        mobile,
      });
    case 'travel':
      return z
        .object({
          destination: requiredText('Destination', 1),
          tripType: requiredText('Trip type', 1),
          startDate: requiredText('Start date', 4),
          endDate: requiredText('End date', 4),
          travellers: numberInRange('Travellers', 1, 20),
          travellerAges: z
            .string()
            .trim()
            .min(1, 'Traveller ages are required.')
            .refine((v) => {
              const ages = v.split(/[,\s]+/).filter(Boolean);
              return ages.length > 0 && ages.every((a) => /^\d{1,3}$/.test(a) && Number(a) <= 100);
            }, 'Enter ages as numbers between 0 and 100, separated by commas.'),
          mobile,
        })
        .superRefine((data, ctx) => {
          if (data.startDate && data.endDate && data.endDate < data.startDate) {
            ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date must be on or after the start date.' });
          }
        });
    case 'home':
      return z.object({
        propertyType: requiredText('Property type', 1),
        city: requiredText('City'),
        propertyValue: numberInRange('Building value', 5, 10000),
        contentsValue: numberInRange('Contents value', 1, 5000),
        mobile,
      });
    case 'business':
      return z.object({
        businessType: requiredText('Business type', 1),
        turnover: numberInRange('Turnover', 5, 100000),
        employees: numberInRange('Employees', 1, 100000),
        coverageNeed: requiredText('Cover needed', 1),
        mobile,
      });
  }
}

function buildQuoteRequest(slug: ProductSlug, values: Record<string, string>, tab: QuoteRequest['tab']): QuoteRequest {
  const mobile = values.mobile.trim();
  const currentYear = TODAY.getFullYear();
  switch (slug) {
    case 'car':
    case 'bike': {
      const isBike = slug === 'bike';
      return {
        tab,
        identifier: `${values.registrationNo.trim().toUpperCase()} · ${isBike ? values.manufacturer : values.make} ${values.model}`.trim(),
        mobile,
        vehicleAgeYears: Math.max(0, currentYear - Number(values.year)),
        ncbPct: values.previousPolicy === 'Expired' || values.previousClaims === 'One or more' ? 0 : 20,
      };
    }
    case 'motor':
      return {
        tab,
        identifier: `${values.registrationNo.trim().toUpperCase()} · ${values.make}`,
        mobile,
        vehicleAgeYears: Math.max(0, currentYear - Number(values.year)),
        ncbPct: 20,
      };
    case 'health': {
      const count = Math.max(1, Math.min(15, Math.round(Number(values.members))));
      return {
        tab: 'health',
        identifier: `${count} member${count > 1 ? 's' : ''} · ${values.city} · ₹${values.sumInsured}L`,
        mobile,
        members: Array.from({ length: count }, (_, i) => (i === 0 ? 'Self' : `Member ${i + 1}`)),
      };
    }
    case 'life':
      return {
        tab: 'life',
        identifier: `₹${values.desiredCover}L cover · age ${values.age}`,
        mobile,
        lifeAge: Number(values.age),
        lifeCoverLakhs: Number(values.desiredCover),
        lifeTobacco: values.tobacco === 'Yes',
      };
    case 'travel': {
      const start = new Date(`${values.startDate}T00:00:00`);
      const end = new Date(`${values.endDate}T00:00:00`);
      const days = Math.max(1, Math.min(365, Math.round((end.getTime() - start.getTime()) / 86400000) + 1 || 1));
      return {
        tab: 'travel',
        identifier: `${values.destination} · ${days} day${days > 1 ? 's' : ''}`,
        mobile,
        destination: values.destination,
        tripDays: days,
      };
    }
    case 'home': {
      const total = Number(values.propertyValue) + Number(values.contentsValue);
      return {
        tab: 'home',
        identifier: `${values.propertyType} · ${values.city}`,
        mobile,
        homeValueLakhs: Math.max(10, Math.min(250, Math.round(total))),
      };
    }
    case 'business':
      return {
        tab: 'business',
        identifier: `${values.businessType} · ${values.coverageNeed}`,
        mobile,
        businessType: values.businessType,
        businessTurnoverLakhs: Number(values.turnover),
      };
  }
}

function ProductQuoteForm({
  slug,
  tab,
  onSubmitQuote,
  onNavigate,
}: {
  slug: ProductSlug;
  tab: QuoteRequest['tab'];
  onSubmitQuote: (req: QuoteRequest) => void;
  onNavigate: (r: PageRoute) => void;
}) {
  const fields = PRODUCT_FORM_FIELDS[slug];
  const schema = useMemo(() => buildProductSchema(slug), [slug]);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Record<string, string>>({
    resolver: zodResolver(schema) as never,
    defaultValues: DEFAULT_VALUES[slug],
    mode: 'onTouched',
  });

  const fieldError = (name: string): string | undefined => {
    const message = errors[name]?.message;
    return typeof message === 'string' ? message : undefined;
  };

  const onValid = async (values: Record<string, string>) => {
    setSubmitError(null);
    await new Promise((resolve) => window.setTimeout(resolve, 250));
    try {
      const request = buildQuoteRequest(slug, values, tab);
      onSubmitQuote(request);
      setSubmitted(true);
    } catch {
      setSubmitError('We could not prepare an estimate from these details. Please review the form and try again.');
    }
  };

  return (
    <BentoCard padding="none" className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/70 px-5 py-4 sm:px-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-deep">Indicative estimate</p>
          <h3 className="mt-0.5 font-display text-lg font-extrabold text-heading">
            Share a few details for your {PRODUCT_DETAILS[slug].categoryLabel.toLowerCase()} estimate
          </h3>
        </div>
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-bold text-body">
          Not a binding quote
        </span>
      </div>

      <div className="p-5 sm:p-7">
        {submitted && (
          <Alert tone="success" title="Indicative plans prepared" className="mb-5">
            <p>
              Your indicative plans have been opened in a dialog. They are planning estimates only — not an insurer offer
              or policy confirmation.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                reset(DEFAULT_VALUES[slug]);
              }}
              className="mt-2 inline-flex min-h-11 cursor-pointer items-center text-xs font-bold text-heading underline underline-offset-2 hover:text-brand-deep"
            >
              Start another estimate
            </button>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => {
              const common = {
                label: field.label,
                error: fieldError(field.name),
                hint: field.hint,
                containerClassName: field.full ? 'sm:col-span-2' : undefined,
                ...register(field.name),
              };
              if (field.type === 'select') {
                return (
                  <SelectInput
                    key={field.name}
                    {...common}
                    options={field.options ?? []}
                  />
                );
              }
              return (
                <TextInput
                  key={field.name}
                  {...common}
                  type={field.type ?? 'text'}
                  placeholder={field.placeholder}
                  autoComplete="off"
                />
              );
            })}

            <div className="sm:col-span-2">
              <TextInput
                label="Mobile number"
                leadingAddon="+91"
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                error={fieldError('mobile')}
                hint="Used only to identify your indicative estimate in this demo. We do not send marketing messages."
                autoComplete="tel-national"
                {...register('mobile', {
                  onChange: (e) => {
                    e.target.value = String(e.target.value).replace(/\D/g, '').slice(0, 10);
                  },
                })}
              />
            </div>
          </div>

          {submitError && <Alert tone="danger">{submitError}</Alert>}

          <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-xs leading-relaxed text-muted">
              By continuing you agree to the Terms &amp; Conditions. Estimates are calculated locally and are not binding
              insurer offers.
            </p>
            <PrimaryButton
              type="submit"
              size="lg"
              disabled={isSubmitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {isSubmitting ? 'Preparing estimate…' : 'View indicative plans'}
            </PrimaryButton>
          </div>
        </form>

        {slug === 'business' && (
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-primary/40 bg-primary-soft p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-heading">
              Complex commercial risk? Ask for a sales consultation instead.
            </p>
            <OutlineButton onClick={() => onNavigate('contact')} rightIcon={<ArrowRight className="h-4 w-4" />}>
              Contact Sales
            </OutlineButton>
          </div>
        )}
      </div>
    </BentoCard>
  );
}

/* -------------------------------------------------------------------------- */
/*  Life cover calculator (interactive, labelled estimates)                   */
/* -------------------------------------------------------------------------- */

function LifeCoverCalculator({ onUseCover }: { onUseCover?: (coverLakhs: number) => void }) {
  const [annualIncome, setAnnualIncome] = useState(1200000);
  const [liabilities, setLiabilities] = useState(3000000);
  const [existingCover, setExistingCover] = useState(2000000);
  const [savings, setSavings] = useState(1000000);

  const incomeCover = Math.max(0, annualIncome) * 10;
  const netNeed = Math.max(0, liabilities + incomeCover - existingCover - savings);
  const recommendedLakhs = Math.max(25, Math.ceil(Math.max(incomeCover, netNeed) / 500000) * 5);

  const formatLakh = (value: number) =>
    `₹${(value / 100000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} Lakh`;

  return (
    <BentoCard padding="md" className="border-primary/40 bg-primary-soft/50">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-deep">Life cover calculator</p>
          <h3 className="mt-1 font-display text-xl font-extrabold text-heading">How much cover might your family need?</h3>
        </div>
        <span className="rounded-full border border-primary/40 bg-white px-3 py-1 text-[11px] font-bold text-body">
          Simplified estimate
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <FormField label="Annual income (₹)" htmlFor="life-calc-income" hint="Take-home or gross annual income, whichever you prefer.">
          <input
            id="life-calc-income"
            type="number"
            min={0}
            step={50000}
            value={annualIncome}
            onChange={(e) => setAnnualIncome(Math.max(0, Number(e.target.value) || 0))}
            className="min-h-11 w-full rounded-input border border-border bg-surface px-3 text-sm font-semibold text-heading focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </FormField>
        <FormField label="Outstanding loans & liabilities (₹)" htmlFor="life-calc-liabilities">
          <input
            id="life-calc-liabilities"
            type="number"
            min={0}
            step={100000}
            value={liabilities}
            onChange={(e) => setLiabilities(Math.max(0, Number(e.target.value) || 0))}
            className="min-h-11 w-full rounded-input border border-border bg-surface px-3 text-sm font-semibold text-heading focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </FormField>
        <FormField label="Existing life cover (₹)" htmlFor="life-calc-existing">
          <input
            id="life-calc-existing"
            type="number"
            min={0}
            step={100000}
            value={existingCover}
            onChange={(e) => setExistingCover(Math.max(0, Number(e.target.value) || 0))}
            className="min-h-11 w-full rounded-input border border-border bg-surface px-3 text-sm font-semibold text-heading focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </FormField>
        <FormField label="Liquid savings & investments (₹)" htmlFor="life-calc-savings">
          <input
            id="life-calc-savings"
            type="number"
            min={0}
            step={100000}
            value={savings}
            onChange={(e) => setSavings(Math.max(0, Number(e.target.value) || 0))}
            className="min-h-11 w-full rounded-input border border-border bg-surface px-3 text-sm font-semibold text-heading focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </FormField>
      </div>

      <div className="mt-5 rounded-2xl border border-primary/40 bg-white p-4 sm:p-5" role="status" aria-live="polite">
        <p className="text-xs font-bold uppercase tracking-wider text-muted">Indicative cover to consider</p>
        <p className="mt-1 font-display text-3xl font-extrabold text-heading">₹{recommendedLakhs} Lakh</p>
        <div className="mt-3 grid gap-2 text-xs text-body sm:grid-cols-3">
          <p><span className="font-bold text-heading">10× income:</span> {formatLakh(incomeCover)}</p>
          <p><span className="font-bold text-heading">Liabilities + income − existing cover − savings:</span> {formatLakh(netNeed)}</p>
          <p><span className="font-bold text-heading">Existing cover:</span> {formatLakh(existingCover)}</p>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Assumption: cover of 10× annual income, plus outstanding liabilities, minus existing cover and liquid savings.
          This is a planning aid only and does not constitute financial advice. Your final requirement may include goals
          such as education, marriage or retirement.
        </p>
        {onUseCover && (
          <button
            type="button"
            onClick={() => onUseCover(recommendedLakhs)}
            className="mt-3 inline-flex min-h-11 cursor-pointer items-center text-xs font-bold text-brand-deep underline underline-offset-2 hover:text-heading"
          >
            Use ₹{recommendedLakhs} Lakh in the quote form
          </button>
        )}
      </div>
    </BentoCard>
  );
}

/* -------------------------------------------------------------------------- */
/*  Insurance detail page                                                     */
/* -------------------------------------------------------------------------- */

interface InsuranceDetailPageProps {
  slug: ProductSlug;
  onNavigate: (r: PageRoute) => void;
  onSubmitQuote: (req: QuoteRequest) => void;
}

export function InsuranceDetailPage({ slug, onNavigate, onSubmitQuote }: InsuranceDetailPageProps) {
  const spec = PRODUCT_DETAILS[slug];
  const extras = PRODUCT_PAGE_EXTRAS[slug];
  const [calcSuggestedCover, setCalcSuggestedCover] = useState<number | null>(null);

  const scrollToForm = () => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    document.getElementById('product-quote-form')?.scrollIntoView({
      behavior: reduce ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const related = PRODUCT_SLUG_LIST.filter((s) => s !== slug && s !== 'motor').slice(0, 3);

  return (
    <div className="pb-4">
      <PageHero
        eyebrow={spec.eyebrow}
        title={spec.title}
        description={spec.heroSummary}
        badge="Indicative estimates"
        breadcrumbs={[
          { label: 'Home', href: '#/' },
          { label: 'Insurance', href: '#/insurance' },
          { label: spec.categoryLabel },
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <PrimaryButton onClick={scrollToForm} rightIcon={<ArrowRight className="h-4 w-4" />}>
            Get indicative estimate
          </PrimaryButton>
          <OutlineButton onClick={() => onNavigate('contact')}>Talk to support</OutlineButton>
        </div>
      </PageHero>

      <div className="w-full space-y-14 px-4 py-10 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 lg:py-14">
        {/* What it is + highlights */}
        <section aria-labelledby="overview-heading" className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <SectionHeading id="overview-heading" eyebrow="What it is" title={`Understanding ${spec.categoryLabel.toLowerCase()}`} />
            <p className="text-base leading-relaxed text-body">{spec.explanation}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {extras.highlights.map((item) => (
                <BentoCard key={item.title} padding="md">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-primary/50 bg-primary-soft text-brand-deep">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 font-display text-sm font-bold text-heading">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-body sm:text-sm">{item.description}</p>
                </BentoCard>
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <BentoCard padding="md" className="border-primary/40">
              <h3 className="font-display text-base font-bold text-heading">Who is it for?</h3>
              <ul className="mt-3 space-y-2.5">
                {spec.whoNeedsIt.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-body">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </BentoCard>
            <div className="rounded-card border border-border bg-surface p-5 text-xs leading-relaxed text-body">
              <p className="mb-1 flex items-center gap-1.5 font-display text-sm font-bold text-heading">
                <FileCheck2 className="h-4 w-4 text-brand-deep" aria-hidden="true" />
                Policy wording summary
              </p>
              <p>{spec.wordingSummary}</p>
              <p className="mt-3 border-t border-border pt-3 text-muted">{spec.taxNote}</p>
            </div>
          </aside>
        </section>

        {/* Coverage */}
        <section aria-labelledby="coverage-heading">
          <SectionHeading
            id="coverage-heading"
            eyebrow="What's typically covered"
            title="Coverage at a glance"
            description="Typical coverage themes across plans in this category. Actual coverage depends on the chosen plan and the authorised insurer’s policy wording."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {spec.coverages.map((coverage) => (
              <CoverageCard key={coverage} title={coverage} description="Subject to policy terms and limits." tone="included" />
            ))}
          </div>
        </section>

        {/* Benefits */}
        <section aria-labelledby="benefits-heading">
          <SectionHeading id="benefits-heading" eyebrow="Benefits" title={`Why consider ${spec.categoryLabel.toLowerCase()}`} />
          <div className="grid gap-4 sm:grid-cols-2">
            {extras.benefits.map((benefit) => (
              <BentoCard key={benefit.title} padding="md" className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                  <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-base font-bold text-heading">{benefit.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-body">{benefit.description}</span>
                </span>
              </BentoCard>
            ))}
          </div>
        </section>

        {/* Car / Bike TP vs comprehensive */}
        {extras.comparison && (slug === 'car' || slug === 'bike' || slug === 'motor') && (
          <section aria-labelledby="tp-vs-comp-heading">
            <SectionHeading
              id="tp-vs-comp-heading"
              eyebrow="Compare cover types"
              title="Third-party vs comprehensive"
              description="Third-party cover is the legal minimum. Comprehensive cover adds protection for your own vehicle, subject to policy terms."
            />
            <ComparisonTable
              columns={extras.comparison.columns}
              rows={extras.comparison.rows}
              featureLabel="Cover feature"
              caption="Comparison of third-party only and comprehensive motor insurance"
            />
          </section>
        )}

        {/* Travel comparison */}
        {extras.comparison && slug === 'travel' && (
          <section aria-labelledby="travel-options-heading">
            <SectionHeading
              id="travel-options-heading"
              eyebrow="Domestic & international"
              title="Choose cover that matches your trip"
              description="Domestic and international travel plans differ in medical limits, baggage benefits and assistance services."
            />
            <ComparisonTable
              columns={extras.comparison.columns}
              rows={extras.comparison.rows}
              featureLabel="Cover feature"
              caption="Comparison of domestic and international travel insurance options"
            />
          </section>
        )}

        {/* Health: plans, waiting periods, PED, network */}
        {slug === 'health' && (
          <>
            <section aria-labelledby="health-plans-heading">
              <SectionHeading
                id="health-plans-heading"
                eyebrow="Individual & family plans"
                title="Plan structures to compare"
                description="The right structure depends on who needs cover, how much sum insured is needed and whether you want shared or individual limits."
              />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {spec.plans.map((plan) => (
                  <BentoCard key={plan} padding="md">
                    <HeartPulse className="h-5 w-5 text-brand-deep" aria-hidden="true" />
                    <h3 className="mt-3 font-display text-sm font-bold text-heading">{plan}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-body">
                      {plan.includes('Family')
                        ? 'One sum insured shared across eligible family members.'
                        : plan.includes('Senior')
                          ? 'Designed for older members, often with co-pay or specific conditions.'
                          : plan.includes('Top-Up')
                            ? 'Sits above a deductible to increase cover affordably.'
                            : plan.includes('Critical')
                              ? 'Lump-sum benefit on diagnosis of listed conditions.'
                              : 'Core hospitalisation protection for an individual or group.'}
                    </p>
                  </BentoCard>
                ))}
              </div>
            </section>

            <section aria-labelledby="health-waiting-heading">
              <SectionHeading
                id="health-waiting-heading"
                eyebrow="Hospitalisation & waiting periods"
                title="What to check before you buy"
                description="Health policies commonly apply waiting periods before certain conditions become payable. These are indicative, not a substitute for policy wording."
              />
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-4">
                  {extras.waitingPeriods?.map((period) => (
                    <BentoCard key={period.title} padding="md" className="flex items-start gap-3">
                      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warning-text" aria-hidden="true" />
                      <span>
                        <span className="block font-display text-sm font-bold text-heading">{period.title}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-body">{period.description}</span>
                      </span>
                    </BentoCard>
                  ))}
                </div>
                <div className="space-y-4">
                  <BentoCard padding="md">
                    <h3 className="font-display text-base font-bold text-heading">Hospitalisation basics</h3>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-body">
                      <li>• Inpatient hospitalisation generally requires admission for at least 24 hours, except listed day-care procedures.</li>
                      <li>• Pre- and post-hospitalisation windows vary by plan; keep prescriptions, bills and discharge summaries.</li>
                      <li>• Room rent limits can trigger proportionate deductions on related charges if a costlier room is chosen.</li>
                      <li>• Non-payable consumables and plan sub-limits may reduce the payable amount.</li>
                    </ul>
                  </BentoCard>
                  <BentoCard padding="md">
                    <h3 className="font-display text-base font-bold text-heading">Pre-existing diseases (PED)</h3>
                    <p className="mt-2 text-sm leading-relaxed text-body">
                      A pre-existing disease is a condition diagnosed or for which medical advice or treatment was received
                      before the policy took effect. PED cover usually begins after a waiting period, and portability can
                      preserve accrued credits when switching insurers. Always disclose medical history accurately.
                    </p>
                  </BentoCard>
                  <BentoCard padding="md" className="border-primary/40 bg-primary-soft/50">
                    <h3 className="font-display text-base font-bold text-heading">Network hospital information</h3>
                    <p className="mt-2 text-sm leading-relaxed text-body">
                      Cashless treatment is available only at hospitals on the insurer’s current network for the specific
                      policy. Network lists change, and planned treatment usually needs pre-authorisation. This demo does not
                      publish a verified hospital network; confirm directly with the authorised insurer before admission.
                    </p>
                  </BentoCard>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Life: term explanation + calculator + premium factors */}
        {slug === 'life' && (
          <>
            <section aria-labelledby="term-explained-heading" className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-4">
                <SectionHeading
                  id="term-explained-heading"
                  eyebrow="Term life explained"
                  title="Pure protection for the people who depend on your income"
                />
                <p className="text-sm leading-relaxed text-body">
                  A term life insurance policy pays a defined sum assured to your nominee if the life insured dies during
                  the policy term. It is designed to replace income, clear liabilities and fund future goals such as
                  education. Because it is pure protection, it generally offers a large cover at a lower premium than
                  savings-linked plans, and it usually has no maturity payout if you survive the term.
                </p>
                <p className="text-sm leading-relaxed text-body">
                  Compare premium payment term, policy term, claim settlement terms, exclusions and rider definitions before
                  applying. Premiums and acceptance depend on medical underwriting and accurate disclosure.
                </p>
              </div>
              <LifeCoverCalculator
                onUseCover={(cover) => {
                  setCalcSuggestedCover(cover);
                  scrollToForm();
                }}
              />
            </section>

            <section aria-labelledby="premium-factors-heading">
              <SectionHeading
                id="premium-factors-heading"
                eyebrow="Premium factors"
                title="What influences your life insurance premium?"
              />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {extras.premiumFactors?.map((factor) => (
                  <BentoCard key={factor.title} padding="md">
                    <h3 className="font-display text-sm font-bold text-heading">{factor.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-body">{factor.description}</p>
                  </BentoCard>
                ))}
              </div>
            </section>
          </>
        )}

        {/* Home specifics */}
        {slug === 'home' && (
          <section aria-labelledby="home-protection-heading">
            <SectionHeading
              id="home-protection-heading"
              eyebrow="Property protection"
              title="Building, contents, fire and burglary"
              description="Home insurance can be bought for the structure, the contents, or both. Check what basis of valuation and perils apply."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: 'Building cover', description: 'Protects the structure — walls, roof, flooring and built-in fittings — on a reconstruction-cost basis.', icon: Building2 },
                { title: 'Fire & natural disasters', description: 'Covers listed perils such as fire, lightning, explosion, flood, storm, cyclone and earthquake, subject to terms.', icon: ShieldAlert },
                { title: 'Burglary & theft', description: 'Covers eligible loss of contents following forcible entry, with documentation such as FIR and itemised lists.', icon: ShieldCheck },
                { title: 'Contents cover', description: 'Protects furniture, appliances, electronics and other household items, often on a replacement-value basis.', icon: HomeIcon },
              ].map((item) => (
                <CoverageCard
                  key={item.title}
                  title={item.title}
                  description={item.description}
                  icon={item.icon}
                  tone="included"
                />
              ))}
            </div>
          </section>
        )}

        {/* Business coverage categories */}
        {slug === 'business' && (
          <section aria-labelledby="business-cover-heading">
            <SectionHeading
              id="business-cover-heading"
              eyebrow="Commercial coverage categories"
              title="Protection built around business risks"
              description="Most businesses combine property cover with liability and employee protections. Complex risks usually need an underwriter review."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {extras.coverageGroups?.map((group) => (
                <CoverageCard key={group.title} title={group.title} description={group.description} tone="included" />
              ))}
            </div>
          </section>
        )}

        {/* Add-ons */}
        <section aria-labelledby="addons-heading">
          <SectionHeading
            id="addons-heading"
            eyebrow="Optional add-ons"
            title="Extend your base cover"
            description="Add-ons are optional and payable in addition to the base premium. Availability and pricing depend on the insurer and plan."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {spec.addons.map((addon) => (
              <CoverageCard
                key={addon}
                title={addon}
                description={extras.addonDescriptions[addon] ?? 'Optional extension subject to the insurer’s policy wording.'}
                tone="addon"
              />
            ))}
          </div>
        </section>

        {/* Exclusions + Eligibility */}
        <section aria-labelledby="exclusions-heading" className="grid gap-6 lg:grid-cols-2">
          <div>
            <SectionHeading id="exclusions-heading" eyebrow="What's not covered" title="Common exclusions" />
            <div className="mt-6 space-y-3">
              {spec.exclusions.map((exclusion) => (
                <CoverageCard key={exclusion} title={exclusion} tone="excluded" />
              ))}
            </div>
          </div>
          <div>
            <SectionHeading id="eligibility-heading" eyebrow="Eligibility" title="Who can apply" />
            <div className="mt-6 rounded-card border border-border bg-surface p-5 sm:p-6">
              <ul className="space-y-3">
                {spec.eligibility.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-body">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted">
                Eligibility is indicative. Final acceptance is subject to the authorised insurer’s underwriting and
                verification.
              </p>
            </div>
          </div>
        </section>

        {/* Claim process */}
        <section aria-labelledby="claim-process-heading">
          <SectionHeading
            id="claim-process-heading"
            eyebrow="Claims"
            title="How the claim process usually works"
            description="Timelines and requirements vary by claim type and insurer. The authorised insurer assesses every claim against the policy wording."
          />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLAIM_PROCESS_STEPS.map((step) => (
              <li key={step.title}>
                <BentoCard padding="md" className="h-full">
                  <h3 className="font-display text-sm font-bold text-heading">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-body">{step.description}</p>
                </BentoCard>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap gap-3">
            <OutlineButton onClick={() => onNavigate('claims')} rightIcon={<ArrowRight className="h-4 w-4" />}>
              Claims assistance
            </OutlineButton>
            <OutlineButton onClick={() => onNavigate('trackClaim')}>Track a claim</OutlineButton>
          </div>
        </section>

        {/* Quote form */}
        <section id="product-quote-form" aria-labelledby="product-quote-heading" className="scroll-mt-36">
          <SectionHeading
            id="product-quote-heading"
            eyebrow="Indicative estimate"
            title="Get an indicative estimate"
            description="Complete the fields below to see formula-based indicative plans. This does not bind any insurer or create a policy."
          />
          {calcSuggestedCover !== null && slug === 'life' && (
            <Alert tone="info" className="mb-5">
              Calculator suggestion: consider around ₹{calcSuggestedCover} Lakh cover. You can enter it in the desired cover
              field below.
            </Alert>
          )}
          <ProductQuoteForm slug={slug} tab={spec.quoteTab} onSubmitQuote={onSubmitQuote} onNavigate={onNavigate} />
        </section>

        {/* FAQs */}
        <section aria-labelledby="product-faq-heading">
          <SectionHeading
            id="product-faq-heading"
            eyebrow="FAQs"
            title={`${spec.categoryLabel} questions`}
          />
          <div className="mx-auto max-w-3xl">
            <Accordion
              items={spec.faqs.map((faq, index) => ({
                id: `product-faq-${slug}-${index}`,
                question: faq.q,
                answer: faq.a,
                category: spec.categoryLabel,
              }))}
              defaultOpenIds={[`product-faq-${slug}-0`]}
            />
          </div>
        </section>

        {/* Related */}
        <section aria-labelledby="related-heading">
          <SectionHeading id="related-heading" eyebrow="Explore more" title="Other insurance categories" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((relatedSlug) => {
              const rel = PRODUCT_DETAILS[relatedSlug];
              const category = INSURANCE_CATEGORIES.find((c) => c.id === relatedSlug);
              return (
                <InsuranceProductCard
                  key={relatedSlug}
                  title={rel.categoryLabel}
                  description={rel.heroSummary}
                  benefit={rel.whoNeedsIt[0] ?? 'Clear protection explained in plain language.'}
                  icon={category?.icon ?? ShieldCheck}
                  href={`#/insurance/${relatedSlug}`}
                  ctaLabel="View cover details"
                />
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <CTASection
          eyebrow="Next step"
          title="Compare before you commit"
          description="Use the indicative estimate above, read the exclusions, and ask support if anything in the policy wording is unclear."
          primaryAction={{ label: 'Get an estimate', onClick: scrollToForm }}
          secondaryAction={{ label: 'Contact Support', onClick: () => onNavigate('contact') }}
          tone="dark"
        />

        <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
          <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Product information on this page is general education, not legal, tax or financial advice. Wait for the
            authorised insurer’s policy wording and schedule before treating any cover as final.
          </span>
        </p>
      </div>
    </div>
  );
}

// Keep Button referenced for the shared UI kit barrel contract (used by consumers of this module).
void Button;
void Building2;
