import type { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  protected abstract readonly path: string;
  readonly heading: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }
}
