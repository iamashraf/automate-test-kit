import { expect, test } from '../../src/fixtures';

test(
  'todo created by API shows in the UI',
  { tag: '@smoke' },
  async ({ api, todoPage, newTodo }) => {
    const todo = newTodo('from api');
    await expect(await api.createTodo(todo)).toBeOK();
    await todoPage.goto();
    await expect(todoPage.item(todo.title)).toBeVisible();
  },
);
