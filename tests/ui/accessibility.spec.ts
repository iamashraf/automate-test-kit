import { expect, test } from '../../src/fixtures';
import { expectNoA11yViolations } from '../../src/utils/a11y';

test(
  'todo page has no WCAG A/AA violations',
  { tag: '@regression' },
  async ({ todoPage, api, newTodo, page }) => {
    const todo = newTodo('a11y');
    await expect(await api.createTodo(todo)).toBeOK();
    await todoPage.goto();
    await expect(todoPage.item(todo.title)).toBeVisible();
    await expectNoA11yViolations(page);
  },
);

test.describe('signed out', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'login page has no WCAG A/AA violations',
    { tag: '@regression' },
    async ({ loginPage, page }) => {
      await loginPage.goto();
      await expectNoA11yViolations(page);
    },
  );
});
