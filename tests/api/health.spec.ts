import { ApiClient } from '../../src/api/ApiClient';
import { env } from '../../src/config/env';
import { test } from '../../src/fixtures';
import { pollUntil } from '../../src/utils/poll';

test('health endpoint reports ok', { tag: '@smoke' }, async ({ request }) => {
  const api = new ApiClient(request, env.apiUrl);
  await pollUntil(async () => (await api.health()).json(), 'API is healthy').toEqual({
    status: 'ok',
  });
});
