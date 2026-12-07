import { ApiClient } from '../../src/api/ApiClient';
import { credentials, env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';

test('login returns a token', { tag: '@smoke' }, async ({ request }) => {
  const { username, password } = credentials();
  const response = await new ApiClient(request, env.apiUrl).login(username, password);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ token: expect.any(String) });
});

test('wrong password is rejected', { tag: '@regression' }, async ({ request }) => {
  const response = await new ApiClient(request, env.apiUrl).login('demo', 'nope');
  expect(response.status()).toBe(401);
});

test('todos require a session', { tag: '@regression' }, async ({ request }) => {
  const response = await request.get(`${env.apiUrl}/api/todos`);
  expect(response.status()).toBe(401);
});
