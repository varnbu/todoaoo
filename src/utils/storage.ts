import { Task, User } from '@/types';

const USERS_KEY = 'four_quadrant_todo_users';
const TASKS_KEY = 'four_quadrant_todo_tasks';
const CURRENT_USER_KEY = 'four_quadrant_todo_current_user';

interface StoredUser {
  id: string;
  email: string;
  password: string;
}

export const storage = {
  getUsers: (): StoredUser[] => {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  },

  saveUsers: (users: StoredUser[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getCurrentUser: (): User | null => {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  },

  getTasks: (userId: string): Task[] => {
    const allTasks = JSON.parse(localStorage.getItem(TASKS_KEY) || '{}');
    return allTasks[userId] || [];
  },

  saveTasks: (userId: string, tasks: Task[]) => {
    const allTasks = JSON.parse(localStorage.getItem(TASKS_KEY) || '{}');
    allTasks[userId] = tasks;
    localStorage.setItem(TASKS_KEY, JSON.stringify(allTasks));
  }
};
