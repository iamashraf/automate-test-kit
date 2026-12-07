import { randomUUID } from 'node:crypto';

export interface NewTodo {
  title: string;
}

export function makeTodo(prefix = 'todo'): NewTodo {
  return { title: `${prefix} ${randomUUID().slice(0, 13)}` };
}
