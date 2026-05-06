import { create } from 'zustand';
import { Task } from '@/types';
import { storage } from '@/utils/storage';
import { useAuth } from './useAuth';

interface TasksState {
  tasks: Task[];
  isLoading: boolean;
  fetchTasks: () => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  reorderTasks: (taskIds: string[]) => void;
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

    const currentTasks = get().tasks;
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      order: currentTasks.length,
    };

    const tasks = [...currentTasks, newTask];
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
  },

  reorderTasks: (taskIds) => {
    const user = useAuth.getState().user;
    if (!user) return;

    const currentTasks = get().tasks;
    const newTasks = taskIds.map((id, index) => {
      const task = currentTasks.find(t => t.id === id);
      return task ? { ...task, order: index } : task!;
    }).filter(Boolean) as Task[];

    const otherTasks = currentTasks.filter(t => !taskIds.includes(t.id));
    const allTasks = [...newTasks, ...otherTasks];

    storage.saveTasks(user.id, allTasks);
    set({ tasks: allTasks });
  },
}));
