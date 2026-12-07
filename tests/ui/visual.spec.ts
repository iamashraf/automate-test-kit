import { expect, test } from '../../src/fixtures';

// Login page only: it has no data that other workers can change.
test.use({ storageState: { cookies: [], origins: [] } });

test('login page looks the same', { tag: '@regression' }, async ({ loginPage, page }) => {
  await loginPage.goto();
  await expect(loginPage.heading).toBeVisible();
  await expect(page).toHaveScreenshot('login.png', { fullPage: true });
});
