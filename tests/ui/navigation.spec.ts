import { credentials } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';

test('moves between Todos and About', { tag: '@smoke' }, async ({ todoPage }) => {
  await todoPage.goto();
  await todoPage.nav.openAbout();
  await expect(todoPage.heading).toHaveText('About');
  await todoPage.nav.openTodos();
  await expect(todoPage.heading).toHaveText('Todos');
});

test.describe('logout', () => {
  // Own session: logging out must not end the shared one.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('ends the session', { tag: '@regression' }, async ({ loginPage, todoPage, page }) => {
    const { username, password } = credentials();
    await loginPage.goto();
    await loginPage.login(username, password);
    await todoPage.nav.logout();
    await expect(page).toHaveURL(/\/login$/);
    await todoPage.goto();
    await expect(page).toHaveURL(/\/login$/);
  });
});
