import type { Locator, Page } from '@playwright/test';

export class NavBar {
  private readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation', { name: 'Main' });
  }

  async openTodos(): Promise<void> {
    await this.root.getByRole('link', { name: 'Todos' }).click();
  }

  async openAbout(): Promise<void> {
    await this.root.getByRole('link', { name: 'About' }).click();
  }

  async logout(): Promise<void> {
    await this.root.getByRole('button', { name: 'Log out' }).click();
  }
}
