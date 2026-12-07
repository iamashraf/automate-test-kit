import { expect, test } from '../../src/fixtures';

test('create, read, update, delete', { tag: '@smoke' }, async ({ api, newTodo }) => {
  const { title } = newTodo();
  const renamed = newTodo('renamed').title;

  const created = await api.createTodo({ title });
  expect(created.status()).toBe(201);
  const todo = await created.json();
  expect(todo).toEqual({ id: expect.any(String), title, done: false });
  expect(await api.listTodos()).toContainEqual(todo);

  const updated = await api.updateTodo(todo.id, { title: renamed, done: true });
  expect(updated.status()).toBe(200);
  expect(await updated.json()).toEqual({ id: todo.id, title: renamed, done: true });

  expect((await api.deleteTodo(todo.id)).status()).toBe(204);
  expect(await api.findTodo(renamed)).toBeUndefined();
  expect((await api.deleteTodo(todo.id)).status()).toBe(404);
});

test('empty title is rejected', { tag: '@regression' }, async ({ api }) => {
  expect((await api.createTodo({ title: '   ' })).status()).toBe(400);
});
