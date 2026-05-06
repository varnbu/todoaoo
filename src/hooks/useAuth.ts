import { create } from 'zustand';
import { User } from '@/types';
import { storage } from '@/utils/storage';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  signUp: (email: string, password: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => void;
  checkSession: () => void;
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,

  signUp: async (email: string, password: string) => {
    const users = storage.getUsers();
    
    if (users.find(u => u.email === email)) {
      return { error: '该邮箱已被注册' };
    }

    const newUser = {
      id: crypto.randomUUID(),
      email,
      password
    };

    users.push(newUser);
    storage.saveUsers(users);

    const user = { id: newUser.id, email: newUser.email };
    storage.setCurrentUser(user);
    set({ user, isLoading: false });

    return { error: null };
  },

  signIn: async (email: string, password: string) => {
    const users = storage.getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return { error: '邮箱或密码错误' };
    }

    const currentUser = { id: user.id, email: user.email };
    storage.setCurrentUser(currentUser);
    set({ user: currentUser, isLoading: false });

    return { error: null };
  },

  signOut: () => {
    storage.setCurrentUser(null);
    set({ user: null, isLoading: false });
  },

  checkSession: () => {
    const user = storage.getCurrentUser();
    set({ user, isLoading: false });
  }
}));
