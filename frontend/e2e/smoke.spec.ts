import { expect, test } from '@playwright/test';
import { seedConsent, watchErrors } from './helpers';

const ORIGIN = 'https://quickcover.example';

interface RouteExpectation {
  url: string;
  h1: RegExp | string;
  title: RegExp | string;
  canonical?: string;
  robots?: string;
  finalHash?: string;
}

const PUBLIC_ROUTES: RouteExpectation[] = [
  { url: '/#/', h1: 'Life moves fast. Your protection should keep up.', title: /Protection for Everything That Matters/, canonical: `${ORIGIN}/` },
  { url: '/#/insurance', h1: 'Insurance built around what matters to you', title: /Insurance Overview/, canonical: `${ORIGIN}/#/insurance` },
  { url: '/#/insurance/motor', h1: 'Complete motor protection for every road journey', title: /Motor Insurance/, canonical: `${ORIGIN}/#/insurance/motor` },
  { url: '/#/insurance/car', h1: 'Car insurance built for clarity on every claim', title: /Car Insurance/, canonical: `${ORIGIN}/#/insurance/car` },
  { url: '/#/insurance/bike', h1: 'Fast, straightforward two-wheeler coverage', title: /Bike Insurance/, canonical: `${ORIGIN}/#/insurance/bike` },
  { url: '/#/insurance/health', h1: 'Hospitalization cover explained in plain language', title: /Health Insurance/, canonical: `${ORIGIN}/#/insurance/health` },
  { url: '/#/insurance/life', h1: 'Long-term financial security for the people you love', title: /Life Insurance/, canonical: `${ORIGIN}/#/insurance/life` },
  { url: '/#/insurance/travel', h1: 'Travel smarter across India and worldwide', title: /Travel Insurance/, canonical: `${ORIGIN}/#/insurance/travel` },
  { url: '/#/insurance/home', h1: 'Protect your home structure and everything inside it', title: /Home Insurance/, canonical: `${ORIGIN}/#/insurance/home` },
  { url: '/#/insurance/business', h1: 'Commercial protection built for growing Indian enterprises', title: /Business Insurance/, canonical: `${ORIGIN}/#/insurance/business` },
  { url: '/#/claims', h1: 'Claims assistance, without the guesswork', title: /Claims Assistance/, canonical: `${ORIGIN}/#/claims` },
  { url: '/#/claims/track', h1: 'Track your claim status', title: /Track Claim Status/, canonical: `${ORIGIN}/#/claims/track` },
  { url: '/#/calculators', h1: 'Calculators that make cover and money easier to plan', title: /Calculators/, canonical: `${ORIGIN}/#/calculators` },
  { url: '/#/resources', h1: 'Insurance guides, explained in plain language', title: /Insurance Guides/, canonical: `${ORIGIN}/#/resources` },
  { url: '/#/resources/glossary', h1: 'Insurance glossary: terms made simple', title: /Insurance Glossary/, canonical: `${ORIGIN}/#/resources/glossary` },
  { url: '/#/about', h1: 'Insurance should be easier to understand', title: /About QuickCover/, canonical: `${ORIGIN}/#/about` },
  { url: '/#/contact', h1: 'Contact QuickCover', title: /Contact Support/, canonical: `${ORIGIN}/#/contact` },
  { url: '/#/faq', h1: 'Frequently asked questions', title: /Frequently Asked Questions/, canonical: `${ORIGIN}/#/faq` },
  { url: '/#/grievance', h1: 'Grievance redressal', title: /Grievance Redressal/, canonical: `${ORIGIN}/#/grievance` },
  { url: '/#/privacy', h1: 'Privacy policy', title: /Privacy Policy/, canonical: `${ORIGIN}/#/privacy` },
  { url: '/#/terms', h1: 'Terms & conditions', title: /Terms & Conditions/, canonical: `${ORIGIN}/#/terms` },
  { url: '/#/utilities', h1: 'Vehicle, health & knowledge workbench', title: /Free Vehicle/, canonical: `${ORIGIN}/#/utilities` },
  { url: '/#/portal', h1: 'Sign in to Customer Portal', title: /Customer Portal/, robots: 'noindex, nofollow' },
  { url: '/#/admin', h1: 'Admin Console Sign In', title: /Admin Console/, robots: 'noindex, nofollow' },
  { url: '/#/employee', h1: 'Employee Portal Sign In', title: /Employee Portal/, robots: 'noindex, nofollow' },
  { url: '/#/agent', h1: 'Agent Portal Sign In', title: /Agent \/ POSP Portal/, robots: 'noindex, nofollow' },
  { url: '/#/unknown-route', h1: 'Page not found', title: /Page Not Found/, robots: 'noindex, nofollow' },
  { url: '/#/404', h1: 'Page not found', title: /Page Not Found/, robots: 'noindex, nofollow', finalHash: '#/not-found' },
  { url: '/#/products', h1: 'Insurance built around what matters to you', title: /Insurance Overview/, canonical: `${ORIGIN}/#/insurance`, finalHash: '#/insurance' },
  { url: '/#/products/car', h1: 'Car insurance built for clarity on every claim', title: /Car Insurance/, canonical: `${ORIGIN}/#/insurance/car`, finalHash: '#/insurance/car' },
];

test.describe('QuickCover public website — routes, shell and homepage', () => {
  test('every route renders the right heading, metadata, canonical and structured data', async ({ page, request }) => {
    test.setTimeout(180000);
    await seedConsent(page);
    const errors = watchErrors(page);

    for (const route of PUBLIC_ROUTES) {
      errors.length = 0;
      await page.goto(route.url, { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 15000 });
      if (route.finalHash) await expect(page).toHaveURL(new RegExp(`${route.finalHash.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));

      await expect(page.getByRole('heading', { level: 1 })).toContainText(route.h1);
      await expect(page).toHaveTitle(route.title);

      const seo = await page.evaluate(() => ({
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
        robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null,
        ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? null,
        jsonLd: document.querySelector('script#qc-route-jsonld')?.textContent ?? null,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));

      expect(seo.canonical, `${route.url} canonical`).toBe(route.canonical ?? null);
      expect(seo.robots, `${route.url} robots`).toBe(route.robots ?? 'index, follow');
      expect(seo.ogImage, `${route.url} og:image`).toBe(`${ORIGIN}/og-cover.png`);
      expect(seo.jsonLd, `${route.url} JSON-LD`).toBeTruthy();
      const graphLength = (JSON.parse(seo.jsonLd!) as { '@graph': unknown[] })['@graph'].length;
      if (route.robots === 'noindex, nofollow') {
        expect(graphLength, `${route.url} private route graph`).toBe(0);
      } else {
        expect(graphLength, `${route.url} graph`).toBeGreaterThan(0);
      }
      expect(seo.overflow, `${route.url} horizontal overflow`).toBeLessThanOrEqual(1);
      expect(errors, `${route.url} console/page errors`).toEqual([]);
    }

    const response = await request.get('/og-cover.png');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  });

  test('header: sticky scroll, active nav, mega menu keyboard flow and header actions', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const header = page.locator('header');
    await expect(header).toHaveAttribute('data-scrolled', 'false');
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect(header).toHaveAttribute('data-scrolled', 'true');
    await page.evaluate(() => window.scrollTo(0, 0));

    await expect(header.getByRole('button', { name: 'QuickCover Insurance — Home' })).toBeVisible();
    const primaryNav = page.getByRole('navigation', { name: 'Primary' });
    await expect(primaryNav.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    for (const label of ['Home', 'Claims', 'Calculators', 'Resources', 'About']) {
      await expect(primaryNav.getByRole('button', { name: label, exact: true })).toBeVisible();
    }

    // Utility strip
    await expect(header.getByRole('button', { name: 'Free Vehicle Checks' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Select preferred language (current: English)' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Accessibility' })).toBeVisible();

    // Mega menu keyboard behaviour
    const trigger = primaryNav.getByRole('button', { name: 'Insurance', exact: true });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = page.getByRole('region', { name: 'Insurance menu' });
    await expect(panel).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(panel.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();

    // Mega menu link navigation
    await trigger.click();
    await panel.getByRole('link', { name: /Health Insurance/ }).click();
    await expect(page).toHaveURL(/#\/insurance\/health$/);
    await expect(primaryNav.getByRole('button', { name: 'Insurance', exact: true })).toHaveAttribute('aria-current', 'page');

    // Header actions
    await expect(header.getByRole('button', { name: 'Renew Policy' })).toBeVisible();
    await header.getByRole('button', { name: 'Login to customer portal' }).click();
    await expect(page.getByRole('dialog', { name: /sign in/i })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await header.getByRole('button', { name: 'Track Claim' }).click();
    await expect(page).toHaveURL(/#\/claims\/track$/);
    await header.getByRole('button', { name: 'Get a Quote' }).click();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.locator('#quote-studio')).toBeInViewport();
    expect(errors).toEqual([]);
  });

  test('footer: four columns, accurate links, contact info and disclosures', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const footer = page.locator('footer');
    const columns = footer.locator('h3');
    await expect(columns).toHaveCount(4);
    await expect(columns).toHaveText(['Insurance', 'Support', 'Company', 'Resources']);
    await expect(footer.getByRole('button', { name: 'QuickCover Insurance — Home' })).toBeVisible();
    await expect(footer.getByText('Demonstration insurance platform', { exact: true })).toBeVisible();
    await expect(footer.getByText('support@quickcover.example')).toBeVisible();
    await expect(footer.getByText('Bengaluru, Karnataka, India')).toBeVisible();
    await expect(footer.getByText(/Regulatory disclosure:/)).toBeVisible();
    await expect(footer.getByText(/© 2026 QuickCover Insurance\. Protection made simple\./)).toBeVisible();

    const social = footer.locator('a[target="_blank"]');
    await expect(social).toHaveCount(5);
    for (let i = 0; i < 5; i += 1) {
      await expect(social.nth(i)).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(social.nth(i)).toHaveAttribute('aria-label', /external platform homepage/);
    }

    // Footer link navigation and renewals action
    await footer.getByRole('link', { name: 'Car Insurance' }).click();
    await expect(page).toHaveURL(/#\/insurance\/car$/);
    await footer.getByRole('button', { name: 'Grievance Redressal' }).click();
    await expect(page).toHaveURL(/#\/grievance$/);
    await footer.getByRole('link', { name: 'Careers' }).click();
    await expect(page).toHaveURL(/#\/about\?focus=careers$/);
    await expect(page.locator('#about-careers')).toBeVisible();
    await footer.getByRole('button', { name: 'Renew Policy' }).click();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.locator('#quote-studio').getByText('Renewal request')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('skip link, cookie notice and dark mode toggle work accessibly', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/#/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Fresh context shows cookie notice
    const banner = page.getByRole('region', { name: 'Cookie and storage notice' });
    await expect(banner).toBeVisible();
    await banner.getByRole('button', { name: 'Got it' }).click();
    await expect(banner).toHaveCount(0);
    expect(await page.evaluate(() => window.localStorage.getItem('quickcover.cookie-notice.v1'))).toContain('essential');

    // Skip link is the first focusable element and moves focus to <main> without touching the hash
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
    await expect(page).toHaveURL(/#\/$/);

    const themeToggle = page.getByRole('button', { name: 'Switch to dark theme' });
    await themeToggle.click();
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    expect(errors).toEqual([]);
  });

  test('homepage sections and claim support CTAs are complete', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/');
    await expect(page.getByRole('heading', { level: 1, name: 'Life moves fast. Your protection should keep up.' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Explore protection' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'How QuickCover works' })).toBeVisible();

    for (const heading of [
      'Quick Quote Studio',
      'Protection for every priority',
      'Five clear steps from quote to policy',
      'Insurance that respects your time',
      'Support when you need to claim',
      'Understand your cover before you choose',
      'Frequently asked questions',
      'Protection starts with one smart decision.',
    ]) {
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }

    await page.getByRole('button', { name: 'Register a Claim' }).click();
    await expect(page).toHaveURL(/#\/claims$/);
    await page.getByRole('button', { name: 'Track Existing Claim' }).first().click();
    await expect(page).toHaveURL(/#\/claims\/track$/);

    await page.goto('/#/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('heading', { name: 'Frequently asked questions', exact: true }).scrollIntoViewIfNeeded();
    const firstFaq = page.locator('main').getByRole('button', { name: /Are quotes calculated in this app/ }).first();
    await expect(firstFaq).toHaveAttribute('aria-expanded', 'true');
    await firstFaq.click();
    await expect(firstFaq).toHaveAttribute('aria-expanded', 'false');
    await firstFaq.click();
    await expect(firstFaq).toHaveAttribute('aria-expanded', 'true');

    await page.getByRole('button', { name: 'Explore protection', exact: true }).last().click();
    await expect(page).toHaveURL(/#\/insurance$/);
    expect(errors).toEqual([]);
  });

  test('Quote Studio: tabs, plate hint, validation, indicative plans and add-ons', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/');
    const studio = page.locator('#quote-studio');
    await expect(studio).toBeVisible();

    const tablist = studio.getByRole('tablist', { name: 'Choose insurance type' });
    for (const label of ['Car', 'Bike', 'Health', 'Life', 'Travel', 'Home', 'Business']) {
      await expect(tablist.getByRole('tab', { name: label })).toBeVisible();
    }

    await studio.getByLabel('Registration Number').fill('KA04DK8337');
    await expect(studio.getByText(/Karnataka/)).toBeVisible();
    await studio.getByLabel('Mobile Number').fill('9876543210');
    await studio.getByRole('checkbox').uncheck();
    await studio.getByRole('button', { name: 'View indicative plans' }).click();
    await expect(studio.getByText('Please accept the Terms & Conditions to view indicative plans.')).toBeVisible();
    await studio.getByRole('checkbox').check();

    await studio.getByLabel('Mobile Number').fill('123');
    await studio.getByRole('button', { name: 'View indicative plans' }).click();
    await expect(studio.getByText('Please enter a valid 10-digit Indian mobile number starting with 6–9.')).toBeVisible();

    await studio.getByLabel('Mobile Number').fill('9876543210');
    await studio.getByLabel('Registration Number').fill('KA');
    await studio.getByRole('button', { name: 'View indicative plans' }).click();
    await expect(studio.getByText(/Enter your registration number/)).toBeVisible();

    await studio.getByLabel('Registration Number').fill('KA04DK8337');
    await studio.getByRole('button', { name: 'View indicative plans' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Plans for KA-04-DK-8337' })).toBeVisible();
    await expect(dialog.locator('#v-age')).toBeVisible();
    await expect(dialog.locator('#v-ncb')).toBeVisible();
    const addons = dialog.locator('button[aria-pressed]');
    await expect(addons).toHaveCount(7);
    await expect(addons.first()).toHaveAttribute('aria-pressed', 'true');
    await addons.first().click();
    await expect(addons.first()).toHaveAttribute('aria-pressed', 'false');
    await addons.first().click();
    await expect(addons.first()).toHaveAttribute('aria-pressed', 'true');

    await dialog.getByRole('button', { name: 'Save local demo draft' }).first().click();
    await expect(dialog.getByText('Local demo draft saved')).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'View in My Policies' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Close quote modal' }).click();
    await expect(dialog).toHaveCount(0);

    // Escape closes modal
    await studio.getByRole('button', { name: 'View indicative plans' }).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('Quote Studio: health chips, pincode validation, draft save/resume and renewal flow', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/');
    const studio = page.locator('#quote-studio');

    // Health tab
    await studio.getByRole('tab', { name: 'Health' }).click();
    await expect(studio.getByText('Members to Insure')).toBeVisible();
    await studio.getByRole('button', { name: 'Spouse' }).click();
    await expect(studio.getByRole('button', { name: 'Spouse' })).toHaveAttribute('aria-pressed', 'true');
    await studio.getByLabel('Pincode (optional)').fill('123');
    await studio.getByLabel('Mobile Number').fill('9876543210');
    await studio.getByRole('button', { name: 'View indicative plans' }).click();
    await expect(studio.getByText('Enter a valid 6-digit PIN code or leave it blank.')).toBeVisible();
    await studio.getByLabel('Pincode (optional)').fill('560001');

    // Save draft and resume after reload
    await studio.getByRole('button', { name: 'Save draft' }).click();
    await expect(studio.getByText(/Draft saved on this device at/)).toBeVisible();
    await page.reload();
    await expect(studio.getByText('Saved quote draft found')).toBeVisible();
    await studio.getByRole('button', { name: 'Resume draft' }).click();
    await expect(studio.getByRole('button', { name: 'Spouse' })).toHaveAttribute('aria-pressed', 'true');
    await expect(studio.getByLabel('Pincode (optional)')).toHaveValue('560001');
    await expect(studio.getByText('Saved quote draft found')).toHaveCount(0);

    // Renewal request flow
    await studio.getByRole('button', { name: 'Renew Policy', exact: true }).click();
    await expect(studio.getByText('Renewal request')).toBeVisible();
    await expect(studio.getByLabel('Policy / Registration Number')).toBeVisible();
    await studio.getByRole('button', { name: 'Back to quote categories' }).click();
    await expect(studio.getByRole('tablist', { name: 'Choose insurance type' })).toBeVisible();
    expect(errors).toEqual([]);
  });
});
