import { test } from '@playwright/test';

const routes = [
  '/#/',
  '/#/insurance',
  '/#/insurance/motor',
  '/#/insurance/car',
  '/#/insurance/bike',
  '/#/insurance/health',
  '/#/insurance/life',
  '/#/insurance/travel',
  '/#/insurance/home',
  '/#/insurance/business',
  '/#/claims',
  '/#/claims/track',
  '/#/calculators',
  '/#/resources',
  '/#/resources/glossary',
  '/#/about',
  '/#/contact',
  '/#/faq',
  '/#/grievance',
  '/#/privacy',
  '/#/terms',
  '/#/utilities',
  '/#/portal',
  '/#/admin',
  '/#/employee',
  '/#/agent',
  '/#/unknown-route',
  '/#/404',
  '/#/products',
  '/#/products/car',
];

test('explore all routes', async ({ page }) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => {
    const url = req.url();
    if (!url.includes('localhost:4000') && !url.includes('fonts.googleapis') && !url.includes('fonts.gstatic')) {
      errors.push(`requestfailed: ${url} ${req.failure()?.errorText}`);
    }
  });

  await page.addInitScript(() => {
    window.localStorage.setItem('quickcover.cookie-notice.v1', JSON.stringify({ essential: true, analytics: false }));
  });

  for (const route of routes) {
    errors.length = 0;
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1', { timeout: 15000 });
    await page.waitForTimeout(350);
    const info = await page.evaluate(() => ({
      href: window.location.href,
      title: document.title,
      h1: Array.from(document.querySelectorAll('h1')).map((h) => h.textContent?.replace(/\s+/g, ' ').trim()),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
      robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null,
      ld: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((s) => s.id || 'no-id'),
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
    }));
    // eslint-disable-next-line no-console
    console.log(JSON.stringify({ route, ...info, errors: [...errors] }));
  }
});
