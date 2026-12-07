import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { NewTodo } from '../data/todo';

export interface Todo {
  id: string;
  title: string;
  done: boolean;
}

export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiUrl: string,
  ) {}

  health(): Promise<APIResponse> {
    return this.request.get(`${this.apiUrl}/api/health`);
  }

  /** The session cookie stays in the request context. */
  login(username: string, password: string): Promise<APIResponse> {
    return this.request.post(`${this.apiUrl}/api/login`, { data: { username, password } });
  }

  async listTodos(): Promise<Todo[]> {
    const response = await this.request.get(`${this.apiUrl}/api/todos`);
    await expect(response).toBeOK();
    return response.json();
  }

  async findTodo(title: string): Promise<Todo | undefined> {
    return (await this.listTodos()).find((todo) => todo.title === title);
  }

  createTodo(todo: NewTodo): Promise<APIResponse> {
    return this.request.post(`${this.apiUrl}/api/todos`, { data: todo });
  }

  updateTodo(id: string, changes: Partial<Omit<Todo, 'id'>>): Promise<APIResponse> {
    return this.request.patch(`${this.apiUrl}/api/todos/${id}`, { data: changes });
  }

  deleteTodo(id: string): Promise<APIResponse> {
    return this.request.delete(`${this.apiUrl}/api/todos/${id}`);
  }
}
