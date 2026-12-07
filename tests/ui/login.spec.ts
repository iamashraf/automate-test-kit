import { credentials } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';

test.use({ storageState: { cookies: [], origins: [] } });

test('valid credentials open the todo list', { tag: '@smoke' }, async ({ loginPage, todoPage }) => {
  const { username, password } = credentials();
  await loginPage.goto();
  await loginPage.login(username, password);
  await expect(todoPage.heading).toHaveText('Todos');
});

const rejected = [
  { name: 'wrong password', username: 'demo', password: 'nope', error: 'Invalid' },
  { name: 'unknown user', username: 'nobody', password: 'demo123', error: 'Invalid' },
  { name: 'empty username', username: '', password: 'demo123', error: 'required' },
  { name: 'empty password', username: 'demo', password: '', error: 'required' },
];

for (const { name, username, password, error } of rejected) {
  test(`rejects ${name}`, { tag: '@regression' }, async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(username, password);
    await expect(loginPage.error).toContainText(error);
    await expect(page).toHaveURL(/\/login$/);
  });
}
