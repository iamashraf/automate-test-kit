// Demo target for the tests. State is in memory. Local use only.
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT || 3210);
const USERNAME = process.env.APP_USERNAME || 'demo';
const PASSWORD = process.env.APP_PASSWORD || 'demo123';

const sessions = new Set();
const todos = new Map();

const files = {
  '/login': ['login.html', 'text/html'],
  '/todos': ['todos.html', 'text/html'],
  '/about': ['about.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css'],
};

function send(res, status, body, headers = {}) {
  if (body === undefined) return res.writeHead(status, headers).end();
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  // Requiring JSON blocks cross-site form posts.
  if (!req.headers['content-type']?.startsWith('application/json')) return null;
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) return null;
  }
  try {
    const body = JSON.parse(raw);
    return body && typeof body === 'object' ? body : null;
  } catch {
    return null;
  }
}

const validTitle = (title) =>
  typeof title === 'string' && title.trim().length > 0 && title.length <= 200;

async function handle(req, res) {
  const path = req.url.split('?')[0];
  const route = `${req.method} ${path}`;
  const token =
    req.headers.authorization?.replace(/^Bearer /, '') ??
    req.headers.cookie?.match(/(?:^|; )session=([^;]+)/)?.[1];
  const authed = sessions.has(token);

  if (route === 'GET /api/health') return send(res, 200, { status: 'ok' });

  if (route === 'POST /api/login') {
    const body = await readJson(req);
    if (!body?.username || !body.password) {
      return send(res, 400, { error: 'Username and password are required' });
    }
    if (body.username !== USERNAME || body.password !== PASSWORD) {
      return send(res, 401, { error: 'Invalid username or password' });
    }
    const session = randomUUID();
    sessions.add(session);
    const cookie = `session=${session}; HttpOnly; SameSite=Strict; Path=/`;
    return send(res, 200, { token: session }, { 'set-cookie': cookie });
  }

  if (path.startsWith('/api/')) {
    if (!authed) return send(res, 401, { error: 'Not logged in' });

    if (route === 'POST /api/logout') {
      sessions.delete(token);
      return send(res, 204);
    }
    // Manual cleanup. Clears todos only, sessions stay valid.
    if (route === 'POST /api/reset') {
      todos.clear();
      return send(res, 204);
    }
    if (route === 'GET /api/todos') return send(res, 200, [...todos.values()]);
    if (route === 'POST /api/todos') {
      const body = await readJson(req);
      if (!validTitle(body?.title)) return send(res, 400, { error: 'Title is required' });
      const todo = { id: randomUUID(), title: body.title.trim(), done: false };
      todos.set(todo.id, todo);
      return send(res, 201, todo);
    }

    const todo = todos.get(path.match(/^\/api\/todos\/([^/]+)$/)?.[1]);
    if (!todo) return send(res, 404, { error: 'Not found' });
    if (req.method === 'DELETE') {
      todos.delete(todo.id);
      return send(res, 204);
    }
    if (req.method === 'PATCH') {
      const body = await readJson(req);
      const badTitle = body?.title !== undefined && !validTitle(body.title);
      const badDone = body?.done !== undefined && typeof body.done !== 'boolean';
      if (!body || badTitle || badDone) return send(res, 400, { error: 'Invalid changes' });
      if (body.title !== undefined) todo.title = body.title.trim();
      if (body.done !== undefined) todo.done = body.done;
      return send(res, 200, todo);
    }
    return send(res, 405, { error: 'Method not allowed' });
  }

  if (route === 'GET /') return send(res, 302, undefined, { location: '/todos' });
  if (req.method !== 'GET' || !Object.hasOwn(files, path)) {
    return send(res, 404, { error: 'Not found' });
  }
  if ((path === '/todos' || path === '/about') && !authed) {
    return send(res, 302, undefined, { location: '/login' });
  }
  const [file, type] = files[path];
  const content = await readFile(new URL(`public/${file}`, import.meta.url));
  res.writeHead(200, {
    'content-type': `${type}; charset=utf-8`,
    'content-security-policy': "default-src 'self'",
  });
  res.end(content);
}

createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error(error);
    if (!res.headersSent) send(res, 500, { error: 'Server error' });
  });
}).listen(PORT, '127.0.0.1', () => console.log(`Demo app on http://127.0.0.1:${PORT}`));
