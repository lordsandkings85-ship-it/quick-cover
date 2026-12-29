import { test, expect } from '@playwright/test';

test.describe('QuickCover E2E flows (Phase 1–3)', () => {
  test('navigates across public, workflow and enterprise routes', async ({ page }) => {
    await page.goto('/#/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Protection for everything that matters/i);

    await page.goto('/#/insurance');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Insurance built around what matters/i);

    await page.goto('/#/insurance/car');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Car insurance/i);

    await page.goto('/#/insurance/health');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Hospitalization cover/i);

    await page.goto('/#/claims');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Claims assistance/i);

    await page.goto('/#/claims/track');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Track your claim status/i);

    await page.goto('/#/calculators');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Calculators/i);

    await page.goto('/#/resources');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Insurance guides/i);

    await page.goto('/#/resources/glossary');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Glossary/i);

    await page.goto('/#/quote');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/indicative insurance quote/i);

    await page.goto('/#/quote/results');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Indicative coverage structures/i);

    await page.goto('/#/renewals');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Policy renewals/i);

    await page.goto('/#/login');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Sign in to QuickCover/i);

    await page.goto('/#/register');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Create your customer account/i);

    await page.goto('/#/forgot-password');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Account recovery/i);

    await page.goto('/#/customer/dashboard');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Sign in to Customer Portal/i);

    await page.goto('/#/contact');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Contact QuickCover/i);

    await page.goto('/#/faq');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Frequently asked questions/i);

    await page.goto('/#/grievance');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Grievance redressal/i);

    await page.goto('/#/privacy');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Privacy policy/i);

    await page.goto('/#/terms');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Terms & conditions/i);

    await page.goto('/#/admin');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Admin Console Sign In/i);
    await expect(page.getByLabel('Corporate Email or Mobile Number')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Get a Quote' })).toHaveCount(0);

    await page.goto('/#/employee');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Employee Portal Sign In/i);
    await expect(page.getByLabel('Corporate Email or Mobile Number')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Get a Quote' })).toHaveCount(0);

    await page.goto('/#/agent');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Agent Portal Sign In/i);
    await expect(page.getByLabel('Corporate Email or Mobile Number')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Get a Quote' })).toHaveCount(0);

    await page.goto('/#/unknown-route-xyz');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Page not found/i);
  });

  test('validates Indian vehicle plate and generates quote modal', async ({ page }) => {
    await page.goto('/#/');
    await page.getByLabel('Registration Number').fill('KA04DK8337');
    await expect(page.locator('#quote-studio').getByText(/Karnataka/i)).toBeVisible();
    await page.getByLabel('Mobile Number').fill('9876543210');
    await page.locator('#quote-studio button[type="submit"]').click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('renders Phase 2 homepage sections and header actions', async ({ page }) => {
    await page.goto('/#/');
    await expect(page.locator('header').getByRole('button', { name: 'Admin', exact: true })).toHaveCount(0);
    await expect(page.locator('header').getByRole('button', { name: 'Employee', exact: true })).toHaveCount(0);
    for (const heading of [
      'Quick Quote Studio',
      'Protection for every priority',
      'Five clear steps from quote to policy',
      'Insurance that respects your time',
      'Support when you need to claim',
      'Understand your cover before you choose',
      'Frequently asked questions',
    ]) {
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }

    await page.goto('/#/calculators');
    await page.locator('header').getByRole('button', { name: 'Get a Quote' }).click();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.locator('#quote-studio')).toBeInViewport();
  });

  test('insurance mega menu is keyboard accessible and routes to canonical /insurance/health', async ({ page }) => {
    await page.goto('/#/');
    const trigger = page.getByRole('button', { name: 'Insurance', exact: true });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const panel = page.getByRole('region', { name: 'Insurance menu' });
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.click();
    await panel.getByRole('link', { name: /Health Insurance/ }).click();
    await expect(page).toHaveURL(/#\/insurance\/health$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Hospitalization cover/i);
  });

  test('quote draft can be saved and resumed from local storage', async ({ page }) => {
    await page.goto('/#/');
    await page.getByLabel('Registration Number').fill('KA04DK8337');
    await page.getByLabel('Mobile Number').fill('9876543210');
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByText(/Draft saved on this device at/i)).toBeVisible();

    await page.reload();
    await expect(page.getByText('Saved quote draft found')).toBeVisible();
    await page.getByRole('button', { name: 'Resume draft' }).click();
    await expect(page.getByLabel('Registration Number')).toHaveValue('KA04DK8337');
  });

  test('mobile viewport has no horizontal overflow and drawer navigation works', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/#/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' });
    await expect(mobileNav).toBeVisible();
    await expect(page.locator('#mobile-nav').getByRole('button', { name: 'Admin', exact: true })).toHaveCount(0);
    await expect(page.locator('#mobile-nav').getByRole('button', { name: 'Employee', exact: true })).toHaveCount(0);
    await mobileNav.getByRole('button', { name: 'Claims' }).click();
    await expect(page).toHaveURL(/#\/claims$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Claims assistance/i);
  });

  test('reduced motion renders hero shield cleanly without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#/');
    await expect(page.getByRole('img', { name: /Golden protection shield/i })).toBeVisible();
    expect(errors).toEqual([]);
  });
});
