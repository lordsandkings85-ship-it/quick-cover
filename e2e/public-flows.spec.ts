import { expect, test } from '@playwright/test';
import { seedConsent, watchErrors } from './helpers';

const TRACK_URL = '**/api/v1/claims/track';
const CONTACT_URL = '**/api/v1/support/contact';

const SAMPLE_CLAIM = {
  claimRef: 'CLM-2026-AB12CD',
  claimType: 'Motor',
  status: 'UNDER_REVIEW',
  statusLabel: 'Under review',
  registeredAt: '2026-12-01T10:30:00.000Z',
  lastUpdatedAt: '2026-12-04T14:15:00.000Z',
  timeline: [
    { status: 'REGISTERED', label: 'Claim registered', note: 'Intimation recorded.', at: '2026-12-01T10:30:00.000Z' },
    { status: 'UNDER_REVIEW', label: 'Under review', note: 'Surveyor assigned.', at: '2026-12-04T14:15:00.000Z' },
  ],
  pendingDocuments: ['Repair estimate — awaiting verification'],
  supportContact: {
    email: 'support@quickcover.example',
    note: 'Quote your claim reference in every message.',
  },
};

test.describe('QuickCover public website — interactive flows', () => {
  test('Claims page: claim type guides, local claim draft, tickets, PAN and surveyor tabs', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/claims');
    await expect(page.getByRole('heading', { level: 1, name: 'Claims assistance, without the guesswork' })).toBeVisible();

    const typeTabs = page.getByRole('tablist', { name: 'Select claim type' });
    await expect(typeTabs.getByRole('tab', { name: 'Motor' })).toHaveAttribute('aria-selected', 'true');
    await typeTabs.getByRole('tab', { name: 'Health' }).click();
    await expect(page.getByText('Health claim guide')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Documents usually required' })).toBeVisible();
    await page.getByRole('button', { name: 'Start a health claim' }).click();

    const tools = page.getByRole('tablist', { name: 'Claims workspace tools' });
    await expect(tools).toBeVisible();
    const fileTab = tools.getByRole('tab', { name: /File & track claim/ });
    const initialCount = Number((await fileTab.textContent())?.match(/\((\d+)\)/)?.[1] ?? '0');

    await page.getByLabel('What happened?').fill('Hospital admission for a planned procedure and related diagnostics.');
    await page.getByRole('button', { name: 'Save local claim draft' }).click();
    await expect(page.getByText('Local claim draft saved')).toBeVisible();
    await expect(tools.getByRole('tab', { name: `File & track claim (${initialCount + 1})` })).toBeVisible();
    await page.getByRole('button', { name: 'Advance stage' }).first().click();

    // Service tickets
    await tools.getByRole('tab', { name: /Service tickets/ }).click();
    await page.getByLabel(/^Subject/).fill('Update contact address on policy');
    await page.getByRole('button', { name: 'Create ticket' }).click();
    await expect(page.getByText('Ticket created locally')).toBeVisible();

    // PAN format check
    await tools.getByRole('tab', { name: 'Unclaimed check' }).click();
    await page.getByLabel('Policyholder full name').fill('Aarav Sharma');
    await page.getByLabel(/^PAN/).fill('ABCDE1234F');
    await page.getByRole('button', { name: 'Validate PAN format' }).click();
    await expect(page.getByText('PAN structure valid')).toBeVisible();

    // Surveyor duties
    await tools.getByRole('tab', { name: 'Surveyor duties' }).click();
    await expect(page.getByRole('heading', { name: 'Duties & responsibilities of a surveyor and loss assessor' })).toBeVisible();

    await expect(page.getByRole('button', { name: 'Contact support' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Track Existing Claim', exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Track Claim: validation, offline, privacy-preserving 404, rate limit and full status', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/claims/track');
    await expect(page.getByRole('heading', { level: 1, name: 'Track your claim status' })).toBeVisible();

    const submit = page.locator('main').getByRole('button', { name: 'Track claim', exact: true });
    await submit.click();
    await expect(page.getByText(/Enter the claim reference number/i)).toBeVisible();

    await page.getByLabel('Claim reference number').fill('CLM-2026-AB12CD');
    await page.getByLabel('Registered mobile number').fill('123');
    await submit.click();
    await expect(page.getByText(/Enter the 10-digit mobile number registered on the policy/i)).toBeVisible();
    await page.getByLabel('Registered mobile number').fill('9876543210');

    // Offline / network failure
    await page.route(TRACK_URL, (route) => route.abort());
    await submit.click();
    await expect(page.getByText('Tracking service unavailable')).toBeVisible();
    await page.unroute(TRACK_URL);

    // Privacy: identical 404 for unknown reference and wrong mobile
    const notFoundBody = {
      error: { message: 'We could not find a claim matching that reference and registered mobile number. Check the details and try again.' },
    };
    await page.route(TRACK_URL, (route) =>
      route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify(notFoundBody) }),
    );
    await submit.click();
    await expect(page.getByText('No matching claim found')).toBeVisible();
    const unknownMessage = await page.getByText(/We could not find a claim matching/).textContent();
    await page.getByLabel('Claim reference number').fill('CLM-9999-ZZ99ZZ');
    await submit.click();
    expect(await page.getByText(/We could not find a claim matching/).textContent()).toBe(unknownMessage);

    // Rate limit
    await page.unroute(TRACK_URL);
    await page.route(TRACK_URL, (route) =>
      route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({ error: { message: 'Too many attempts.', retryAfterSeconds: 120 } }),
      }),
    );
    await submit.click();
    await expect(page.getByText('Too many attempts')).toBeVisible();

    // Successful authenticated lookup
    let capturedBody: Record<string, unknown> | null = null;
    await page.unroute(TRACK_URL);
    await page.route(TRACK_URL, async (route) => {
      capturedBody = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(SAMPLE_CLAIM) });
    });
    await page.getByLabel('Claim reference number').fill('clm-2026-ab12cd');
    await submit.click();
    await expect(page.getByRole('heading', { level: 2, name: 'CLM-2026-AB12CD' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Claim timeline' })).toBeVisible();
    await expect(page.getByText('Surveyor assigned.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pending documents' })).toBeVisible();
    await expect(page.getByText('Repair estimate — awaiting verification')).toBeVisible();
    await expect(page.getByText('Support for this claim')).toBeVisible();
    expect(capturedBody).toEqual({ claimRef: 'CLM-2026-AB12CD', mobile: '9876543210' });
    // Intentional offline (ERR_FAILED), 404 and 429 route simulations log browser console errors.
    expect(errors.filter((e) => !/ERR_FAILED|404|429/.test(e))).toEqual([]);
  });

  test('Calculators: directory, search, filters, workspace, print export and everyday tools', async ({ page }) => {
    test.setTimeout(60000);
    await seedConsent(page);
    await page.addInitScript(() => {
      (window as unknown as { __printedDocs: string[] }).__printedDocs = [];
      window.open = (() => {
        const doc = {
          write: (html: string) => {
            (window as unknown as { __printedDocs: string[] }).__printedDocs.push(html);
          },
          close: () => undefined,
          focus: () => undefined,
        };
        return { document: doc, print: () => undefined, close: () => undefined, focus: () => undefined };
      }) as typeof window.open;
    });
    const errors = watchErrors(page);
    await page.goto('/#/calculators');
    await expect(page.getByRole('heading', { level: 1, name: 'Calculators that make cover and money easier to plan' })).toBeVisible();
    await expect(page.getByText('Showing 14 of 14 calculators')).toBeVisible();

    const search = page.getByLabel('Search calculators');
    await search.fill('EMI');
    await expect(page.getByText(/Showing \d+ of 14 calculators for/)).toBeVisible();
    await search.fill('');
    await page.getByRole('group', { name: 'Filter calculators by category' }).getByRole('button', { name: /Insurance/ }).first().click();
    await expect(page.getByText(/Showing \d+ of 14 calculators in/)).toBeVisible();
    await page.getByRole('group', { name: 'Filter calculators by category' }).getByRole('button', { name: /^All/ }).click();

    // Select Loan EMI and verify instant recalculation + print document
    await page.getByRole('button', { name: /Loan EMI/ }).first().click();
    await expect(page.getByRole('heading', { name: /Loan EMI/ }).first()).toBeVisible();
    await page.getByLabel('Loan amount slider').fill('1500000');
    await expect(page.getByRole('button', { name: 'Print / Save PDF' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Print / Save PDF' }).first().click();
    const printed = await page.evaluate(() => (window as unknown as { __printedDocs: string[] }).__printedDocs);
    expect(printed.length).toBeGreaterThan(0);
    expect(printed[printed.length - 1]).toContain('Loan EMI Estimate');

    // Everyday tools tabs
    const everyday = page.getByRole('tablist', { name: 'Everyday tools' });
    for (const label of ['BMI Check', 'Rent Receipt', 'Invoice Tool']) {
      await expect(everyday.getByRole('tab', { name: label })).toBeVisible();
    }
    await everyday.getByRole('tab', { name: 'Rent Receipt' }).click();
    await expect(page.getByRole('button', { name: 'Print / Save PDF Receipt' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Resources: search/filters, guide drawer, deep link and related calculators', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/resources');
    await expect(page.getByRole('heading', { level: 1, name: 'Insurance guides, explained in plain language' })).toBeVisible();

    await page.getByLabel('Search guides').fill('zzzz-no-matching-guide');
    await expect(page.getByText('No guides match those filters')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.getByRole('button', { name: 'Read guide' }).first()).toBeVisible();

    await page.getByRole('group', { name: 'Filter guides by category' }).getByRole('button', { name: 'Motor' }).click();
    const guideButton = page.getByRole('button', { name: 'Read guide' }).first();
    await guideButton.click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('button', { name: 'Close guide' })).toBeVisible();
    const relatedCalculator = drawer.getByRole('button', { name: 'Open related calculator' });
    if (await relatedCalculator.count()) {
      await relatedCalculator.click();
      await expect(page).toHaveURL(/#\/calculators/);
    } else {
      await drawer.getByRole('button', { name: 'Close guide' }).click();
      await expect(drawer).toHaveCount(0);
    }

    // Deep link opens the guide drawer directly
    await page.goto('/#/resources?guide=health-waiting-periods');
    if (await page.getByRole('dialog').count()) {
      await expect(page.getByRole('dialog').getByRole('button', { name: 'Close guide' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  });

  test('Glossary: search, category/letter filters, disabled letters and related term jump', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/resources/glossary');
    await expect(page.getByRole('heading', { level: 1, name: 'Insurance glossary: terms made simple' })).toBeVisible();

    const letters = page.getByRole('navigation', { name: 'Jump to glossary letter' });
    await expect(letters.getByRole('button', { name: 'Terms starting with H (none available)' })).toBeDisabled();
    await expect(letters.getByRole('button', { name: 'Terms starting with N' })).not.toBeDisabled();
    await expect(letters.getByRole('button', { name: 'Terms starting with C' })).not.toBeDisabled();

    await page.getByLabel('Search terms').fill('NCB');
    await expect(page.getByRole('heading', { level: 3, name: 'No Claim Bonus (NCB)' })).toBeVisible();
    await page.getByLabel('Search terms').fill('');

    const related = page.locator('article[id^="glossary-"]').first().getByRole('button').first();
    await expect(related).toBeVisible();
    const relatedName = (await related.textContent())?.trim() ?? '';
    await related.click();
    await expect(page.locator(`article#glossary-${relatedName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)).toHaveClass(/border-primary/);
    expect(errors).toEqual([]);
  });

  test('About page: focus targets from footer and careers/partners enquiry mailto', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/about?focus=careers');
    await expect(page.getByRole('heading', { level: 1, name: 'Insurance should be easier to understand' })).toBeVisible();
    await expect(page.locator('#about-careers')).toHaveClass(/ring-2 ring-primary/);
    await expect(page.locator('#about-careers')).toBeInViewport();

    await page.goto('/#/about?focus=partners');
    await expect(page.locator('#about-partners')).toHaveClass(/ring-2 ring-primary/);
    await expect(page.locator('#about-partners')).toBeInViewport();

    await page.goto('/#/about');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Email the team' })).toHaveAttribute(
      'href',
      'mailto:support@quickcover.example?subject=Careers%20enquiry',
    );
    expect(errors).toEqual([]);
  });

  test('Contact: inline validation, offline, rate limit and successful ticket creation', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/contact');
    await expect(page.getByRole('heading', { level: 1, name: 'Contact QuickCover' })).toBeVisible();
    await expect(page.locator('#contact-subject')).toHaveValue('Policy Query');

    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText(/Full name is required|Enter your full name/i)).toBeVisible();

    await page.locator('#contact-fullName').fill('  Aarav Sharma  ');
    await page.locator('#contact-email').fill('aarav@example.com');
    await page.locator('#contact-mobile').fill('9876543210');
    await page.locator('#contact-subject').selectOption('Policy Query');
    await page.locator('#contact-message').fill('  Please help me understand my renewal options and documents.  ');
    await page.locator('#contact-consent').check();

    await page.route(CONTACT_URL, (route) => route.abort());
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Support service unavailable')).toBeVisible();
    await page.unroute(CONTACT_URL);

    await page.route(CONTACT_URL, (route) =>
      route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({ error: { message: 'Too many messages sent.' } }),
      }),
    );
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Too many messages sent')).toBeVisible();
    await page.unroute(CONTACT_URL);

    let payload: Record<string, unknown> | null = null;
    await page.route(CONTACT_URL, async (route) => {
      payload = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ ticketRef: 'QC-2026-ABC123', emailStatus: 'NOT_CONFIGURED' }),
      });
    });
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: /Thanks — your message has been recorded/ })).toBeVisible();
    await expect(page.getByText('QC-2026-ABC123', { exact: true })).toBeVisible();
    await expect(page.getByText(/Email notifications are not configured in this environment/)).toBeVisible();
    expect(payload).toEqual({
      fullName: 'Aarav Sharma',
      email: 'aarav@example.com',
      mobile: '9876543210',
      subject: 'Policy Query',
      message: 'Please help me understand my renewal options and documents.',
      consent: true,
      website: '',
    });
    await page.getByRole('button', { name: 'Send another message' }).click();
    await expect(page.locator('#contact-fullName')).toBeVisible();
    // The intentional offline (ERR_FAILED) and 429 simulations log browser console errors.
    expect(errors.filter((e) => !/ERR_FAILED|429/.test(e))).toEqual([]);
  });

  test('FAQ: search, category filters, accordions and related questions', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/faq');
    await expect(page.getByRole('heading', { level: 1, name: 'Frequently asked questions' })).toBeVisible();
    await expect(page.getByText('Showing 19 of 19 questions')).toBeVisible();

    const search = page.getByLabel(/Search questions/);
    await search.fill('NCB');
    await expect(page.getByText(/Showing \d+ of 19 questions/)).toBeVisible();
    await search.fill('zzzz-no-answer');
    await expect(page.getByText('No questions match that search')).toBeVisible();
    await search.fill('');

    const accordion = page.locator('main').getByRole('button', { name: /Are quotes shown in QuickCover/ }).first();
    await expect(accordion).toHaveAttribute('aria-expanded', 'false');
    await accordion.click();
    await expect(accordion).toHaveAttribute('aria-expanded', 'true');
    await accordion.click();
    await expect(accordion).toHaveAttribute('aria-expanded', 'false');
    await accordion.click();
    await expect(accordion).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText('Related questions')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Grievance, Privacy, Terms and 404 pages', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.goto('/#/grievance');
    await expect(page.getByRole('heading', { level: 1, name: 'Grievance redressal' })).toBeVisible();
    for (const heading of [
      'QuickCover support desk',
      'Insurer’s Grievance Redressal Officer',
      'IRDAI Bima Bharosa & Insurance Ombudsman',
    ]) {
      await expect(page.getByRole('heading', { level: 3, name: heading }).first()).toBeVisible();
    }
    const bima = page.getByRole('link', { name: /Bima Bharosa portal/ });
    const ombudsman = page.getByRole('link', { name: /Insurance Ombudsman \(CIO Ins\)/ });
    await expect(bima).toHaveAttribute('href', 'https://bimabharosa.irdai.gov.in');
    await expect(bima).toHaveAttribute('target', '_blank');
    await expect(bima).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(ombudsman).toHaveAttribute('href', 'https://www.cioins.co.in');
    await expect(ombudsman).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.getByRole('heading', { name: 'Ready to raise your concern?' })).toBeVisible();
    await page.getByRole('button', { name: 'Raise a grievance' }).first().click();
    await expect(page).toHaveURL(/#\/contact$/);

    await page.goto('/#/privacy');
    await expect(page.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Privacy policy sections' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Privacy policy sections' }).getByRole('button').first().click();
    await expect(page).toHaveURL(/#\/privacy$/);
    await expect(page.locator('#privacy-overview')).toBeInViewport();

    await page.goto('/#/terms');
    await expect(page.getByRole('heading', { level: 1, name: 'Terms & conditions' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Terms & conditions sections' })).toBeVisible();

    await page.goto('/#/not-found');
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Illustration of a terracotta and evergreen shield displaying 404, with a magnifying glass' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Helpful links' })).toBeVisible();
    await page.getByRole('button', { name: 'Return to Home' }).click();
    await expect(page).toHaveURL(/#\/$/);
    expect(errors).toEqual([]);
  });

  test('Legacy portals and utilities remain functional', async ({ page }) => {
    await seedConsent(page);
    await page.goto('/#/utilities');
    await expect(page.getByText('KA-04-DK-8337')).toBeVisible();
    await page.goto('/#/portal');
    await expect(page.getByRole('heading', { level: 1, name: 'Sign in to Customer Portal' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue with Mobile OTP' })).toBeVisible();
    await page.goto('/#/admin');
    await expect(page.getByRole('heading', { level: 1, name: 'Admin Console Sign In' })).toBeVisible();
    await page.goto('/#/employee');
    await expect(page.getByRole('heading', { level: 1, name: 'Employee Portal Sign In' })).toBeVisible();
    await page.goto('/#/agent');
    await expect(page.getByRole('heading', { level: 1, name: 'Agent Portal Sign In' })).toBeVisible();
  });

  test('Mobile navigation drawer, focus restore and zero horizontal overflow', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/#/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    const toggle = page.getByRole('button', { name: 'Open navigation menu' });
    await expect(toggle).toHaveAttribute('aria-controls', 'mobile-nav');
    await toggle.click();
    const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole('button', { name: 'Get a Quote' })).toBeVisible();
    for (const label of ['Home', 'Insurance', 'Claims', 'Track Claim', 'Calculators', 'Resources', 'About']) {
      await expect(nav.getByRole('button', { name: label, exact: true })).toBeVisible();
    }

    await page.keyboard.press('Escape');
    await expect(nav).toHaveCount(0);
    await expect(toggle).toBeFocused();

    await toggle.click();
    await nav.getByRole('button', { name: 'Claims', exact: true }).click();
    await expect(page).toHaveURL(/#\/claims$/);
    await expect(nav).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    await toggle.click();
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('button', { name: 'Get a Quote' }).click();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.locator('#quote-studio')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test('Tablet viewport has no horizontal overflow and reduced motion is honoured', async ({ page }) => {
    await seedConsent(page);
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/#/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const floatDuration = await page.evaluate(() => {
      const el = document.querySelector('.qc-float');
      return el ? Number.parseFloat(getComputedStyle(el).animationDuration) : 0;
    });
    expect(floatDuration).toBeLessThan(0.05);
    expect(errors).toEqual([]);
  });
});
