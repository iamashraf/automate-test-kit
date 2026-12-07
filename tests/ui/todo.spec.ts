import { expect, test } from '../../src/fixtures';
import { pollUntil } from '../../src/utils/poll';

test.beforeEach(({ todoPage }) => todoPage.goto());

test('adds a todo', { tag: '@smoke' }, async ({ todoPage, newTodo }) => {
  const { title } = newTodo();
  await todoPage.addTodo(title);
  await expect(todoPage.item(title)).toBeVisible();
  await expect(todoPage.toast.message).toHaveText('Todo added');
});

test('completes a todo', { tag: '@regression' }, async ({ todoPage, newTodo, api }) => {
  const { title } = newTodo();
  await todoPage.addTodo(title);
  await todoPage.completeTodo(title);
  await pollUntil(async () => (await api.findTodo(title))?.done, 'todo saved as done').toBe(true);
  await todoPage.page.reload();
  await expect(todoPage.checkbox(title)).toBeChecked();
});

test('renames a todo', { tag: '@regression' }, async ({ todoPage, newTodo }) => {
  const { title } = newTodo();
  const renamed = newTodo('renamed').title;
  await todoPage.addTodo(title);
  await todoPage.renameTodo(title, renamed);
  await expect(todoPage.item(renamed)).toBeVisible();
  await expect(todoPage.item(title)).toHaveCount(0);
});

test('deletes a todo', { tag: '@regression' }, async ({ todoPage, newTodo }) => {
  const { title } = newTodo();
  await todoPage.addTodo(title);
  await todoPage.deleteTodo(title);
  await expect(todoPage.item(title)).toHaveCount(0);
  await expect(todoPage.toast.message).toHaveText('Todo deleted');
});

test(
  'shows user input as text, not HTML',
  { tag: '@regression' },
  async ({ todoPage, newTodo }) => {
    const { title } = newTodo('<img src=x onerror=alert(1)>');
    await todoPage.addTodo(title);
    await expect(todoPage.item(title)).toBeVisible();
    await expect(todoPage.item(title).getByRole('img')).toHaveCount(0);
  },
);

// fixme: the demo app has no bulk delete yet. Remove .fixme when it does.
test.fixme('clears all completed todos', async ({ todoPage, newTodo }) => {
  const { title } = newTodo();
  await todoPage.addTodo(title);
  await todoPage.completeTodo(title);
  await todoPage.clearCompleted();
  await expect(todoPage.item(title)).toHaveCount(0);
});
