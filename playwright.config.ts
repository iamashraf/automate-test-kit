import { defineConfig, devices } from '@playwright/test';
import { credentials, env } from './src/config/env';

export const STORAGE_STATE = '.auth/user.json';

function browser(name: string, device: string) {
  return {
    name,
    testDir: './tests/ui',
    dependencies: ['setup'],
    use: { ...devices[device], storageState: STORAGE_STATE },
  };
}

function demoServer() {
  const { username, password } = credentials();
  return {
    command: 'node demo-app/server.mjs',
    url: env.baseUrl,
    env: {
      PORT: new URL(env.baseUrl).port || '80',
      APP_USERNAME: username,
      APP_PASSWORD: password,
    },
    reuseExistingServer: !env.ci,
  };
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.ci,
  retries: env.ci ? 2 : 0,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: env.ci
    ? [['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }], ['github']]
    : 'list',
  use: {
    baseURL: env.baseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },
  projects: [
    { name: 'setup', testDir: './tests/setup', testMatch: '*.setup.ts' },
    browser('chromium', 'Desktop Chrome'),
    ...(env.allBrowsers
      ? [browser('firefox', 'Desktop Firefox'), browser('webkit', 'Desktop Safari')]
      : []),
    ...(env.mobile ? [browser('mobile-chrome', 'Pixel 7')] : []),
    { name: 'api', testDir: './tests/api' },
  ],
  webServer: env.isLocal ? demoServer() : undefined,
});
