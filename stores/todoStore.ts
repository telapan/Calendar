'use client';

import { create } from 'zustand';
import { Todo, TodoList } from '@/types';
import { generateId } from '@/lib/utils';
import { fetchResource, persistResource } from '@/lib/dataClient';

interface TodoState {
  todos: Todo[];
  lists: TodoList[];
  initialized: boolean;
  isLoading: boolean;
  error?: string;
  initialize: () => Promise<void>;
  addTodo: (todo: Omit<Todo, 'id' | 'createdAt'>) => void;
  updateTodo: (id: string, todo: Partial<Todo>) => void;
  deleteTodo: (id: string) => void;
  toggleTodo: (id: string) => void;
  addList: (list: Omit<TodoList, 'id'>) => void;
  updateList: (id: string, list: Partial<TodoList>) => void;
  deleteList: (id: string) => void;
}

const TODO_RESOURCE: Parameters<typeof fetchResource>[0] = 'todos';
const LIST_RESOURCE: Parameters<typeof fetchResource>[0] = 'todo-lists';

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  lists: [],
  initialized: false,
  isLoading: false,
  error: undefined,

  initialize: async () => {
    if (get().initialized || get().isLoading) return;
    set({ isLoading: true });
    try {
      const [todos, lists] = await Promise.all([
        fetchResource<Todo[]>(TODO_RESOURCE),
        fetchResource<TodoList[]>(LIST_RESOURCE),
      ]);
      set({
        todos,
        lists,
        initialized: true,
        isLoading: false,
        error: undefined,
      });
    } catch (error) {
      console.error('Failed to load tasks', error);
      set({ error: 'Failed to load tasks', isLoading: false });
    }
  },

  addTodo: (todo) => {
    const previous = get().todos;
    const newTodo: Todo = {
      ...todo,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...previous, newTodo];
    set({ todos: updated });

    persistResource(TODO_RESOURCE, updated).catch((error) => {
      console.error('Failed to add task', error);
      set({ todos: previous, error: 'Failed to add task' });
    });
  },

  updateTodo: (id, updatedTodo) => {
    const previous = get().todos;
    const updated = previous.map((todo) =>
      todo.id === id ? { ...todo, ...updatedTodo } : todo
    );
    set({ todos: updated });

    persistResource(TODO_RESOURCE, updated).catch((error) => {
      console.error('Failed to update task', error);
      set({ todos: previous, error: 'Failed to update task' });
    });
  },

  deleteTodo: (id) => {
    const previous = get().todos;
    const updated = previous.filter((todo) => todo.id !== id);
    set({ todos: updated });

    persistResource(TODO_RESOURCE, updated).catch((error) => {
      console.error('Failed to delete task', error);
      set({ todos: previous, error: 'Failed to delete task' });
    });
  },

  toggleTodo: (id) => {
    const previous = get().todos;
    const updated = previous.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    set({ todos: updated });

    persistResource(TODO_RESOURCE, updated).catch((error) => {
      console.error('Failed to toggle task', error);
      set({ todos: previous, error: 'Failed to toggle task' });
    });
  },

  addList: (list) => {
    const previous = get().lists;
    const updated = [...previous, { ...list, id: generateId() }];
    set({ lists: updated });

    persistResource(LIST_RESOURCE, updated).catch((error) => {
      console.error('Failed to add list', error);
      set({ lists: previous, error: 'Failed to add list' });
    });
  },

  updateList: (id, updatedList) => {
    const previous = get().lists;
    const updated = previous.map((list) =>
      list.id === id ? { ...list, ...updatedList } : list
    );
    set({ lists: updated });

    persistResource(LIST_RESOURCE, updated).catch((error) => {
      console.error('Failed to update list', error);
      set({ lists: previous, error: 'Failed to update list' });
    });
  },

  deleteList: (id) => {
    if (id === 'default') {
      set({ error: 'Default list cannot be removed' });
      return;
    }

    const previousLists = get().lists;
    const previousTodos = get().todos;
    const updatedLists = previousLists.filter((list) => list.id !== id);
    const updatedTodos = previousTodos.filter((todo) => todo.listId !== id);
    set({ lists: updatedLists, todos: updatedTodos });

    Promise.all([
      persistResource(LIST_RESOURCE, updatedLists),
      persistResource(TODO_RESOURCE, updatedTodos),
    ]).catch((error) => {
      console.error('Failed to delete list', error);
      set({
        lists: previousLists,
        todos: previousTodos,
        error: 'Failed to delete list',
      });
    });
  },
}));

