import type { Locator, Page } from '@playwright/test';
import { NavBar } from '../components/NavBar';
import { Toast } from '../components/Toast';
import { BasePage } from './BasePage';

export class TodoPage extends BasePage {
  protected readonly path = '/todos';
  readonly nav: NavBar;
  readonly toast: Toast;

  constructor(page: Page) {
    super(page);
    this.nav = new NavBar(page);
    this.toast = new Toast(page);
  }

  item(title: string): Locator {
    return this.page.getByTestId('todo-item').filter({ hasText: title });
  }

  checkbox(title: string): Locator {
    return this.item(title).getByRole('checkbox');
  }

  async addTodo(title: string): Promise<void> {
    await this.page.getByLabel('New todo').fill(title);
    await this.page.getByRole('button', { name: 'Add' }).click();
  }

  async completeTodo(title: string): Promise<void> {
    await this.checkbox(title).check();
  }

  async clearCompleted(): Promise<void> {
    await this.page.getByRole('button', { name: 'Clear completed' }).click();
  }

  async renameTodo(title: string, newTitle: string): Promise<void> {
    await this.item(title).getByRole('button', { name: 'Edit' }).click();
    await this.page.getByLabel('Edit title').fill(newTitle);
    await this.page.getByRole('button', { name: 'Save' }).click();
  }

  async deleteTodo(title: string): Promise<void> {
    await this.item(title).getByRole('button', { name: 'Delete' }).click();
  }
}
