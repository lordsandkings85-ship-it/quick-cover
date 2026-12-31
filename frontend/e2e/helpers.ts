import type { Page } from '@playwright/test';

/** Seed cookie consent so banners do not overlap interactions in non-banner tests. */
export async function seedConsent(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'quickcover.cookie-notice.v1',
      JSON.stringify({ essential: true, analytics: false }),
    );
  });
}

/** Capture console errors and uncaught page exceptions. Clear the array between navigations as needed. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}
