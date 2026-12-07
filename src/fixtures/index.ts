import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../api/ApiClient';
import { credentials, env } from '../config/env';
import { makeTodo, type NewTodo } from '../data/todo';
import { LoginPage } from '../pages/LoginPage';
import { TodoPage } from '../pages/TodoPage';
import { log } from '../utils/logger';

interface Fixtures {
  loginPage: LoginPage;
  todoPage: TodoPage;
  /** Logged-in API client. */
  api: ApiClient;
  /** Unique todo data. Any todo with this title is deleted after the test. */
  newTodo: (prefix?: string) => NewTodo;
}

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  todoPage: async ({ page }, use) => use(new TodoPage(page)),
  api: async ({ request }, use) => {
    const api = new ApiClient(request, env.apiUrl);
    const { username, password } = credentials();
    await expect(await api.login(username, password)).toBeOK();
    await use(api);
  },
  newTodo: async ({ api }, use) => {
    const titles = new Set<string>();
    await use((prefix) => {
      const todo = makeTodo(prefix);
      titles.add(todo.title);
      return todo;
    });
    for (const { id, title } of await api.listTodos()) {
      if (!titles.has(title)) continue;
      const response = await api.deleteTodo(id);
      if (!response.ok()) log(`cleanup failed for "${title}": ${response.status()}`);
    }
  },
});

export { expect };
