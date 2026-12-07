import type { Locator, Page } from '@playwright/test';

export class Toast {
  readonly message: Locator;

  constructor(page: Page) {
    this.message = page.getByRole('status');
  }
}
