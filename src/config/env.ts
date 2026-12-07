import { config } from 'dotenv';

config({ quiet: true });

function url(name: string, fallback: string): string {
  const value = process.env[name] || fallback;
  if (!/^https?:\/\//.test(value) || !URL.canParse(value)) {
    throw new Error(`${name} must be an http(s) URL, got "${value}"`);
  }
  return value.replace(/\/+$/, '');
}

const baseUrl = url('BASE_URL', 'http://127.0.0.1:3210');

export const env = {
  baseUrl,
  apiUrl: url('API_URL', baseUrl),
  isLocal: ['localhost', '127.0.0.1', '[::1]'].includes(new URL(baseUrl).hostname),
  ci: Boolean(process.env.CI),
  allBrowsers: process.env.ALL_BROWSERS === '1',
  mobile: process.env.MOBILE === '1',
};

/** Read lazily, so tests that never log in run without credentials. */
export function credentials(): { username: string; password: string } {
  const username = process.env.APP_USERNAME || (env.isLocal ? 'demo' : '');
  const password = process.env.APP_PASSWORD || (env.isLocal ? 'demo123' : '');
  if (!username || !password) {
    throw new Error(`Set APP_USERNAME and APP_PASSWORD to test ${env.baseUrl}`);
  }
  return { username, password };
}
