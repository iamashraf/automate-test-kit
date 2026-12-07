import { expect } from '@playwright/test';

/** Retry a non-UI check (API, DB) until its matcher passes. */
export function pollUntil<T>(probe: () => Promise<T>, message: string) {
  return expect.poll(probe, { message, timeout: 10_000, intervals: [100, 250, 500, 1_000] });
}
