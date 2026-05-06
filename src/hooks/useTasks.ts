import { create } from 'zustand';
import { Task } from '@/types';
import { storage } from '@/utils/storage';
import { useAuth } from './useAuth';

interface TasksState {
  tasks: Task[];
  isLoading: boolean;
  fetchTasks: () => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
}

export const useTasks = create<TasksState>((set, get) => ({
  tasks: [],
  isLoading: false,

  fetchTasks: () => {
    const user = useAuth.getState().user;
    if (!user) return;

    const tasks = storage.getTasks(user.id);
    set({ tasks });
  },

  addTask: (taskData) => {
    const user = useAuth.getState().user;
    if (!user) return;

    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const tasks = [...get().tasks, newTask];
    storage.saveTasks(user.id, tasks);
    set({ tasks });
  },

  updateTask: (id, updates) => {
    const user = useAuth.getState().user;
    if (!user) return;

    const tasks = get().tasks.map(task => 
      task.id === id 
        ? { ...task, ...updates, updatedAt: new Date().toISOString() }
        : task
    );

    storage.saveTasks(user.id, tasks);
    set({ tasks });
  },

  deleteTask: (id) => {
    const user = useAuth.getState().user;
    if (!user) return;

    const tasks = get().tasks.filter(task => task.id !== id);
    storage.saveTasks(user.id, tasks);
    set({ tasks });
  }
}));
