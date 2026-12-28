/**
 * Route-level SEO metadata, canonical URLs and JSON-LD structured data.
 *
 * The app uses hash routes (`#/insurance/car`), so canonical URLs and sitemap
 * entries reflect the hash URL while the deployment origin is configurable via
 * `VITE_SITE_ORIGIN` (defaults to the demonstration domain `quickcover.example`).
 */
import type { PageRoute } from '../components/AppShell';
import { PRODUCT_DETAILS, type ProductSlug } from '../data/productCatalogDetails';
import { FAQ_ENTRIES } from '../data/faqContent';

export const SITE_ORIGIN = (
  (import.meta.env?.VITE_SITE_ORIGIN as string | undefined) || 'https://quickcover.example'
).replace(/\/+$/, '');

export const SITE_NAME = 'QuickCover Insurance';

/** Absolute URL of the default Open Graph / Twitter card image (1200×630 PNG in /public). */
export const SOCIAL_IMAGE_URL = `${SITE_ORIGIN}/og-cover.png`;
export const SOCIAL_IMAGE_ALT =
  'QuickCover Insurance — Protection for Everything That Matters. 7 insurance categories, 14 planning calculators and guided claims support.';

export interface RouteSeo {
  title: string;
  description: string;
  canonical?: string;
  robots: string;
  jsonLd: Record<string, unknown>;
}

interface Crumbs {
  name: string;
  /** Hash path without leading `#/` (empty string for home). */
  path: string;
}

const INDEX = 'index, follow';
const NOINDEX = 'noindex, nofollow';

/** Build a public URL from a hash path such as `insurance/car` (home = `''`). */
export function publicUrl(hashPath = ''): string {
  const clean = hashPath.replace(/^#?\/?/, '').replace(/\/+$/, '');
  return clean ? `${SITE_ORIGIN}/#/${clean}` : `${SITE_ORIGIN}/`;
}

function truncate(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function breadcrumbLd(crumbs: Crumbs[]): Record<string, unknown> | null {
  if (crumbs.length === 0) return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: publicUrl(crumb.path),
    })),
  };
}

function webPageLd(name: string, description: string, url?: string): Record<string, unknown> {
  return {
    '@type': 'WebPage',
    name,
    description,
    inLanguage: 'en-IN',
    ...(url ? { url } : {}),
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: publicUrl() },
  };
}

function faqPageLd(entries: { question: string; answer: string }[]): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    mainEntity: entries.map((entry) => ({
      '@type': 'Question',
      name: entry.question,
      acceptedAnswer: { '@type': 'Answer', text: entry.answer },
    })),
  };
}

interface RouteMeta {
  title: string;
  description: string;
  path: string;
  crumbs?: Crumbs[];
  robots?: string;
  indexable?: boolean;
}

const HOME_CRUMB: Crumbs = { name: 'Home', path: '' };

const ROUTE_META: Record<Exclude<PageRoute, 'insurance'>, RouteMeta> = {
  home: {
    title: 'QuickCover Insurance | Protection for Everything That Matters',
    description:
      'Explore insurance solutions designed to protect your family, vehicle, health and future — 7 cover types, 14 calculators and claims guidance.',
    path: '',
  },
  claims: {
    title: 'Claims Assistance — Register or Track a Claim | QuickCover',
    description:
      'Get guidance through the insurance claim process: first steps, documents usually needed, the typical timeline and how to track an existing claim.',
    path: 'claims',
    crumbs: [HOME_CRUMB, { name: 'Claims', path: 'claims' }],
  },
  trackClaim: {
    title: 'Track Claim Status Securely | QuickCover Insurance',
    description:
      'Track your claim status securely with your claim reference number and the mobile number registered on the policy.',
    path: 'claims/track',
    crumbs: [
      HOME_CRUMB,
      { name: 'Claims', path: 'claims' },
      { name: 'Track Claim', path: 'claims/track' },
    ],
  },
  calculators: {
    title: 'Insurance & Financial Calculators (14 Free Tools) | QuickCover',
    description:
      '14 free insurance and financial calculators: car and bike premiums, health cover, term insurance, EMI, income tax, 80D, HRA, EPF, PPF, SIP and FD.',
    path: 'calculators',
    crumbs: [HOME_CRUMB, { name: 'Calculators', path: 'calculators' }],
  },
  resources: {
    title: 'Insurance Guides & Resources | QuickCover Insurance',
    description:
      'Plain-language insurance guides, explainers and popular topics to help you understand coverage, claims, premiums and policy terms before you choose.',
    path: 'resources',
    crumbs: [HOME_CRUMB, { name: 'Resources', path: 'resources' }],
  },
  glossary: {
    title: 'Insurance Glossary — Plain-Language Definitions | QuickCover',
    description:
      'Understand insurance terms with clear, plain-language definitions — from NCB and IDV to waiting periods, deductibles, sum insured and exclusions.',
    path: 'resources/glossary',
    crumbs: [
      HOME_CRUMB,
      { name: 'Resources', path: 'resources' },
      { name: 'Insurance Glossary', path: 'resources/glossary' },
    ],
  },
  about: {
    title: 'About QuickCover Insurance — Our Mission & Operating Model',
    description:
      'Learn who QuickCover is, how we work with authorised insurers, our customer-first principles and how to contact or partner with us.',
    path: 'about',
    crumbs: [HOME_CRUMB, { name: 'About', path: 'about' }],
  },
  contact: {
    title: 'Contact Support — Send a Tracked Message | QuickCover',
    description:
      'Contact QuickCover support. Send a message with your query and receive a tracked ticket reference. Details are validated on the server.',
    path: 'contact',
    crumbs: [HOME_CRUMB, { name: 'Contact', path: 'contact' }],
  },
  faq: {
    title: 'Frequently Asked Questions (FAQs) | QuickCover Insurance',
    description:
      'Find answers to common questions about insurance quotes, policies, claims, payments, documents, KYC, privacy and calculators.',
    path: 'faq',
    crumbs: [HOME_CRUMB, { name: 'FAQs', path: 'faq' }],
  },
  grievance: {
    title: 'Grievance Redressal & Escalation Process | QuickCover',
    description:
      'How to raise an insurance grievance, the escalation path from support desk to insurer GRO, and IRDAI Bima Bharosa and Insurance Ombudsman channels.',
    path: 'grievance',
    crumbs: [HOME_CRUMB, { name: 'Grievance Redressal', path: 'grievance' }],
  },
  privacy: {
    title: 'Privacy Policy | QuickCover Insurance',
    description:
      'Read how QuickCover collects, uses, shares, secures and retains personal data, and the rights available to you under applicable data protection law.',
    path: 'privacy',
    crumbs: [HOME_CRUMB, { name: 'Privacy Policy', path: 'privacy' }],
  },
  terms: {
    title: 'Terms & Conditions | QuickCover Insurance',
    description:
      'Terms and conditions for using QuickCover’s website, calculators and claims guidance, including estimates, acceptable use and regulatory disclosures.',
    path: 'terms',
    crumbs: [HOME_CRUMB, { name: 'Terms & Conditions', path: 'terms' }],
  },
  utilities: {
    title: 'Free Vehicle & Document Utilities | QuickCover Insurance',
    description:
      'Free vehicle and document utilities: check a vehicle registration plate, PAN format, PIN code and other everyday helpers.',
    path: 'utilities',
    crumbs: [HOME_CRUMB, { name: 'Utilities', path: 'utilities' }],
  },
  notFound: {
    title: 'Page Not Found | QuickCover Insurance',
    description:
      'The page you requested could not be found. Explore insurance categories, claims guidance, calculators and helpful resources.',
    path: 'not-found',
    robots: NOINDEX,
    indexable: false,
  },
  portal: {
    title: 'Customer Portal | QuickCover Insurance',
    description: 'Customer portal for QuickCover policyholders.',
    path: 'portal',
    robots: NOINDEX,
    indexable: false,
  },
  admin: {
    title: 'Admin Console | QuickCover Insurance',
    description: 'Internal admin console for the QuickCover demonstration platform.',
    path: 'admin',
    robots: NOINDEX,
    indexable: false,
  },
  employee: {
    title: 'Employee Portal | QuickCover Insurance',
    description: 'Internal employee portal for the QuickCover demonstration platform.',
    path: 'employee',
    robots: NOINDEX,
    indexable: false,
  },
  agent: {
    title: 'Agent / POSP Portal | QuickCover Insurance',
    description: 'Agent and POSP portal for the QuickCover demonstration platform.',
    path: 'agent',
    robots: NOINDEX,
    indexable: false,
  },
  quote: {
    title: 'Create Insurance Quote | QuickCover Insurance',
    description: 'Create an indicative insurance quote across motor, health, life, travel, home and business cover.',
    path: 'quote',
    crumbs: [HOME_CRUMB, { name: 'Quote', path: 'quote' }],
  },
  quoteResults: {
    title: 'Compare Indicative Offers | QuickCover Insurance',
    description: 'Compare indicative coverage structures, deductibles, exclusions and tax breakdowns.',
    path: 'quote/results',
    robots: NOINDEX,
    indexable: false,
  },
  proposal: {
    title: 'Insurance Proposal | QuickCover Insurance',
    description: 'Save and review your insurance proposal draft and disclosures.',
    path: 'proposal',
    robots: NOINDEX,
    indexable: false,
  },
  payment: {
    title: 'Order Summary & Payment | QuickCover Insurance',
    description: 'Review your order summary before server-verified Razorpay checkout.',
    path: 'payment',
    robots: NOINDEX,
    indexable: false,
  },
  policyDetail: {
    title: 'Policy Summary | QuickCover Insurance',
    description: 'View coverage details, schedule PDF and renewal information.',
    path: 'policy',
    robots: NOINDEX,
    indexable: false,
  },
  renewals: {
    title: 'Policy Renewals | QuickCover Insurance',
    description: 'Review upcoming policy expirations and request renewals.',
    path: 'renewals',
    crumbs: [HOME_CRUMB, { name: 'Renewals', path: 'renewals' }],
  },
  auth: {
    title: 'Customer Sign In | QuickCover Insurance',
    description: 'Sign in securely with OTP to access your QuickCover customer portal.',
    path: 'login',
    robots: NOINDEX,
    indexable: false,
  },
};

const INSURANCE_OVERVIEW_META: RouteMeta = {
  title: 'Insurance Overview — Compare 7 Cover Types | QuickCover',
  description:
    'Compare car, bike, health, life, travel, home and business insurance in one place. Understand coverage, benefits, exclusions and add-ons before you buy.',
  path: 'insurance',
  crumbs: [HOME_CRUMB, { name: 'Insurance', path: 'insurance' }],
};

const CATEGORY_ORDER: ProductSlug[] = ['car', 'bike', 'health', 'life', 'travel', 'home', 'business'];

/** Compute full SEO metadata (pure; safe to unit test without a DOM). */
export function getRouteSeo(route: PageRoute, productSlug: ProductSlug | null = null): RouteSeo {
  // Product detail pages
  if (route === 'insurance' && productSlug && productSlug in PRODUCT_DETAILS) {
    const spec = PRODUCT_DETAILS[productSlug];
    const path = `insurance/${productSlug}`;
    const canonical = publicUrl(path);
    const title = `${spec.categoryLabel} — Coverage, Add-ons & FAQs | QuickCover`;
    const description = truncate(spec.heroSummary);
    const crumbs: Crumbs[] = [
      HOME_CRUMB,
      { name: 'Insurance', path: 'insurance' },
      { name: spec.categoryLabel, path },
    ];
    const graph: Record<string, unknown>[] = [
      webPageLd(title, description, canonical),
      faqPageLd(spec.faqs.map((entry) => ({ question: entry.q, answer: entry.a }))),
      breadcrumbLd(crumbs)!,
    ];
    return {
      title,
      description,
      canonical,
      robots: INDEX,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // Insurance overview (or a slug that somehow isn't in the catalogue)
  const meta = route === 'insurance' ? INSURANCE_OVERVIEW_META : ROUTE_META[route];
  const canonical = meta.indexable === false ? undefined : publicUrl(meta.path);

  const graph: Record<string, unknown>[] = [];

  if (route === 'home') {
    graph.push(
      {
        '@type': 'WebSite',
        name: SITE_NAME,
        url: publicUrl(),
        description: meta.description,
        inLanguage: 'en-IN',
      },
      {
        '@type': 'Organization',
        name: SITE_NAME,
        url: publicUrl(),
        description:
          'Demonstration digital insurance platform helping people understand, compare and manage insurance in plain language.',
      },
      webPageLd(meta.title, meta.description, publicUrl()),
    );
  } else if (route === 'insurance') {
    graph.push(
      webPageLd(meta.title, meta.description, canonical),
      {
        '@type': 'CollectionPage',
        name: 'Insurance overview',
        description: meta.description,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: CATEGORY_ORDER.map((slug, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: PRODUCT_DETAILS[slug].categoryLabel,
            url: publicUrl(`insurance/${slug}`),
          })),
        },
      },
    );
  } else if (route === 'faq') {
    graph.push(
      webPageLd(meta.title, meta.description, canonical),
      faqPageLd(FAQ_ENTRIES.map((entry) => ({ question: entry.question, answer: entry.answer }))),
    );
  } else if (meta.indexable !== false) {
    graph.push(webPageLd(meta.title, meta.description, canonical));
  }

  const crumbLd = meta.crumbs ? breadcrumbLd(meta.crumbs) : null;
  if (crumbLd) graph.push(crumbLd);

  return {
    title: meta.title,
    description: meta.description,
    canonical,
    robots: meta.robots ?? INDEX,
    jsonLd: { '@context': 'https://schema.org', '@graph': graph },
  };
}

/* -------------------------------------------------------------------------- */
/*  DOM application                                                           */
/* -------------------------------------------------------------------------- */

function upsertMeta(attribute: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Apply metadata, canonical link and JSON-LD to the live document. */
export function applyRouteSeo(route: PageRoute, productSlug: ProductSlug | null = null): void {
  if (typeof document === 'undefined') return;
  const seo = getRouteSeo(route, productSlug);

  document.title = seo.title;

  upsertMeta('name', 'description', seo.description);
  upsertMeta('name', 'robots', seo.robots);
  upsertMeta('property', 'og:title', seo.title);
  upsertMeta('property', 'og:description', seo.description);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:locale', 'en_IN');
  upsertMeta('property', 'og:image', SOCIAL_IMAGE_URL);
  upsertMeta('property', 'og:image:width', '1200');
  upsertMeta('property', 'og:image:height', '630');
  upsertMeta('property', 'og:image:alt', SOCIAL_IMAGE_ALT);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', seo.title);
  upsertMeta('name', 'twitter:description', seo.description);
  upsertMeta('name', 'twitter:image', SOCIAL_IMAGE_URL);
  upsertMeta('name', 'twitter:image:alt', SOCIAL_IMAGE_ALT);

  if (seo.canonical) {
    upsertMeta('property', 'og:url', seo.canonical);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', seo.canonical);
  } else {
    document.head.querySelector('link[rel="canonical"]')?.remove();
    document.head.querySelector('meta[property="og:url"]')?.remove();
  }

  let script = document.head.querySelector<HTMLScriptElement>('script#qc-route-jsonld');
  if (!script) {
    script = document.createElement('script');
    script.id = 'qc-route-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
}
