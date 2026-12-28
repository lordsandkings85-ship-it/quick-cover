import { describe, expect, it } from 'vitest';
import type { PageRoute } from '../../components/AppShell';
import { PRODUCT_DETAILS, PRODUCT_SLUG_LIST, type ProductSlug } from '../../data/productCatalogDetails';
import {
  SITE_NAME,
  SITE_ORIGIN,
  SOCIAL_IMAGE_ALT,
  SOCIAL_IMAGE_URL,
  getRouteSeo,
  publicUrl,
  type RouteSeo,
} from '../seo';
import indexHtmlRaw from '../../../index.html?raw';
import sitemapRaw from '../../../public/sitemap.xml?raw';
import robotsRaw from '../../../public/robots.txt?raw';

interface GraphNode {
  '@type': string;
  [key: string]: unknown;
}

function graphOf(seo: RouteSeo): GraphNode[] {
  return (seo.jsonLd['@graph'] as GraphNode[]) ?? [];
}

function typesOf(seo: RouteSeo): string[] {
  return graphOf(seo).map((node) => node['@type']);
}

const PUBLIC_PAGES: { route: PageRoute; slug?: ProductSlug; path: string }[] = [
  { route: 'home', path: '' },
  { route: 'insurance', path: 'insurance' },
  ...PRODUCT_SLUG_LIST.map((slug) => ({
    route: 'insurance' as PageRoute,
    slug,
    path: `insurance/${slug}`,
  })),
  { route: 'claims', path: 'claims' },
  { route: 'trackClaim', path: 'claims/track' },
  { route: 'calculators', path: 'calculators' },
  { route: 'resources', path: 'resources' },
  { route: 'glossary', path: 'resources/glossary' },
  { route: 'about', path: 'about' },
  { route: 'contact', path: 'contact' },
  { route: 'faq', path: 'faq' },
  { route: 'grievance', path: 'grievance' },
  { route: 'privacy', path: 'privacy' },
  { route: 'terms', path: 'terms' },
  { route: 'utilities', path: 'utilities' },
];

const NOINDEX_ROUTES: PageRoute[] = ['notFound', 'portal', 'admin', 'employee', 'agent'];

function metaContent(html: string, attribute: 'name' | 'property', key: string): string | null {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = html.match(new RegExp(`<meta\\s+${attribute}="${escapedKey}"\\s+content="([^"]*)"`, 'i'));
  return match ? match[1] : null;
}

describe('Route SEO metadata', () => {
  it('builds absolute public URLs for hash routes and the home page', () => {
    expect(publicUrl()).toBe(`${SITE_ORIGIN}/`);
    expect(publicUrl('')).toBe(`${SITE_ORIGIN}/`);
    expect(publicUrl('#/insurance/car/')).toBe(`${SITE_ORIGIN}/#/insurance/car`);
    expect(publicUrl('resources/glossary')).toBe(`${SITE_ORIGIN}/#/resources/glossary`);
  });

  it('provides unique, indexable titles, descriptions and canonicals for every public route', () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const canonicals = new Set<string>();

    for (const { route, slug, path } of PUBLIC_PAGES) {
      const seo = getRouteSeo(route, slug ?? null);
      const label = path || 'home';
      expect(seo.title, label).toBeTruthy();
      expect(seo.description.length, label).toBeGreaterThan(50);
      expect(seo.description.length, label).toBeLessThanOrEqual(160);
      expect(seo.robots, label).toBe('index, follow');
      expect(seo.canonical, label).toBe(publicUrl(path));
      expect(typesOf(seo), label).toContain('WebPage');
      expect(seo.jsonLd['@context'], label).toBe('https://schema.org');
      titles.add(seo.title);
      descriptions.add(seo.description);
      canonicals.add(seo.canonical!);
    }

    expect(titles.size).toBe(PUBLIC_PAGES.length);
    expect(descriptions.size).toBe(PUBLIC_PAGES.length);
    expect(canonicals.size).toBe(PUBLIC_PAGES.length);
  });

  it('adds WebSite and Organization structured data only to the home route', () => {
    const home = getRouteSeo('home');
    expect(typesOf(home)).toEqual(['WebSite', 'Organization', 'WebPage']);
    expect(graphOf(home)[0].name).toBe(SITE_NAME);
    expect(graphOf(home)[1].name).toBe(SITE_NAME);

    for (const { route, slug } of PUBLIC_PAGES.filter((item) => item.route !== 'home')) {
      const types = typesOf(getRouteSeo(route, slug ?? null));
      expect(types, route).not.toContain('WebSite');
      expect(types, route).not.toContain('Organization');
    }
  });

  it('emits breadcrumb JSON-LD on every public sub-page except home', () => {
    expect(typesOf(getRouteSeo('home'))).not.toContain('BreadcrumbList');
    for (const { route, slug, path } of PUBLIC_PAGES.filter((item) => item.path)) {
      const seo = getRouteSeo(route, slug ?? null);
      const crumbs = graphOf(seo).find((node) => node['@type'] === 'BreadcrumbList');
      expect(crumbs, path).toBeDefined();
      const items = crumbs!.itemListElement as Array<{ position: number; name: string; item: string }>;
      expect(items[0]).toMatchObject({ position: 1, name: 'Home', item: publicUrl('') });
      expect(items[items.length - 1].item, path).toBe(publicUrl(path));
      expect(items.map((item) => item.position)).toEqual(items.map((_, index) => index + 1));
    }
  });

  it('emits FAQPage structured data only on the FAQ page and product detail pages', () => {
    const faqSeo = getRouteSeo('faq');
    const faqNode = graphOf(faqSeo).find((node) => node['@type'] === 'FAQPage');
    expect(faqNode).toBeDefined();
    expect(Array.isArray(faqNode!.mainEntity)).toBe(true);
    expect((faqNode!.mainEntity as unknown[]).length).toBeGreaterThan(5);

    for (const { route, slug, path } of PUBLIC_PAGES) {
      const seo = getRouteSeo(route, slug ?? null);
      const expectsFaq = route === 'faq' || (route === 'insurance' && Boolean(slug));
      expect(typesOf(seo).includes('FAQPage'), path || 'home').toBe(expectsFaq);
    }

    for (const slug of PRODUCT_SLUG_LIST) {
      const spec = PRODUCT_DETAILS[slug];
      const seo = getRouteSeo('insurance', slug);
      expect(seo.title).toContain(spec.categoryLabel);
      const faqNode = graphOf(seo).find((node) => node['@type'] === 'FAQPage')!;
      const questions = faqNode.mainEntity as Array<{ '@type': string; name: string; acceptedAnswer: { '@type': string; text: string } }>;
      expect(questions).toHaveLength(spec.faqs.length);
      expect(questions[0]).toMatchObject({
        '@type': 'Question',
        name: spec.faqs[0].q,
        acceptedAnswer: { '@type': 'Answer', text: spec.faqs[0].a },
      });
      const crumbs = graphOf(seo).find((node) => node['@type'] === 'BreadcrumbList')!;
      const items = crumbs.itemListElement as Array<{ name: string; item: string }>;
      expect(items.map((item) => item.name)).toEqual(['Home', 'Insurance', spec.categoryLabel]);
      expect(items[2].item).toBe(seo.canonical);
    }
  });

  it('falls back to the insurance overview for an unknown slug', () => {
    const overview = getRouteSeo('insurance');
    const fallback = getRouteSeo('insurance', 'travel-unknown' as ProductSlug);
    expect(fallback).toEqual(overview);
    expect(overview.canonical).toBe(publicUrl('insurance'));
  });

  it('marks the 404 and private portals noindex without a canonical URL', () => {
    for (const route of NOINDEX_ROUTES) {
      const seo = getRouteSeo(route);
      expect(seo.robots, route).toBe('noindex, nofollow');
      expect(seo.canonical, route).toBeUndefined();
      expect(graphOf(seo), route).toEqual([]);
      expect(seo.title, route).not.toBe('');
    }
  });

  it('keeps the static index.html head and base JSON-LD in sync with the home route', () => {
    const home = getRouteSeo('home');
    expect(indexHtmlRaw).toContain(`<title>${home.title}</title>`);
    expect(metaContent(indexHtmlRaw, 'name', 'description')).toBe(home.description);
    expect(metaContent(indexHtmlRaw, 'name', 'robots')).toBe(home.robots);
    expect(metaContent(indexHtmlRaw, 'property', 'og:title')).toBe(home.title);
    expect(metaContent(indexHtmlRaw, 'property', 'og:description')).toBe(home.description);
    expect(metaContent(indexHtmlRaw, 'property', 'og:url')).toBe(home.canonical);
    expect(metaContent(indexHtmlRaw, 'property', 'og:image')).toBe(SOCIAL_IMAGE_URL);
    expect(metaContent(indexHtmlRaw, 'property', 'og:image:alt')).toBe(SOCIAL_IMAGE_ALT);
    expect(metaContent(indexHtmlRaw, 'name', 'twitter:card')).toBe('summary_large_image');
    expect(metaContent(indexHtmlRaw, 'name', 'twitter:image')).toBe(SOCIAL_IMAGE_URL);
    expect(indexHtmlRaw).toContain(`<link rel="canonical" href="${home.canonical}" />`);

    const jsonLdMatch = indexHtmlRaw.match(
      /<script type="application\/ld\+json" id="qc-route-jsonld">([\s\S]*?)<\/script>/,
    );
    expect(jsonLdMatch).not.toBeNull();
    expect(JSON.parse(jsonLdMatch![1])).toEqual(home.jsonLd);
  });
});

describe('Static crawl assets', () => {
  it('lists every canonical public URL in the sitemap, without private or legacy routes', () => {
    const locs = Array.from(sitemapRaw.matchAll(/<loc>([^<]+)<\/loc>/g)).map((match) => match[1]);
    expect(new Set(locs).size).toBe(locs.length);
    expect(locs).toHaveLength(PUBLIC_PAGES.length);

    for (const { route, slug, path } of PUBLIC_PAGES) {
      const canonical = getRouteSeo(route, slug ?? null).canonical!;
      expect(locs, path || 'home').toContain(canonical);
    }

    for (const forbidden of ['/products', '/portal', '/admin', '/employee', '/agent', 'not-found', '/404']) {
      expect(locs.some((loc) => loc.includes(forbidden)), forbidden).toBe(false);
    }
  });

  it('publishes a robots.txt without ineffective hash-fragment rules', () => {
    expect(robotsRaw).toContain('User-agent: *');
    expect(robotsRaw).toContain('Allow: /');
    expect(robotsRaw).toContain('Disallow: /api/');
    expect(robotsRaw).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);
    expect(robotsRaw).not.toMatch(/^Disallow:\s*\/#\//m);
  });
});
