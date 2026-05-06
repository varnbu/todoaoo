export interface Task {
  id: string;
  title: string;
  description?: string;
  isImportant: boolean;
  isUrgent: boolean;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
}
