import { STORAGE_STATE } from '../../playwright.config';
import { credentials } from '../../src/config/env';
import { expect, test as setup } from '../../src/fixtures';
import { log } from '../../src/utils/logger';

setup('authenticate', async ({ loginPage, page }) => {
  const { username, password } = credentials();
  await loginPage.goto();
  await loginPage.login(username, password);
  await expect(page).toHaveURL(/\/todos$/);
  await page.context().storageState({ path: STORAGE_STATE });
  log(`session saved to ${STORAGE_STATE}`);
});
