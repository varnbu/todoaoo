import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTasks } from '@/hooks/useTasks';
import { Task } from '@/types';
import Quadrant from '@/components/Quadrant';
import TaskModal from '@/components/TaskModal';
import { Plus, LogOut, User } from 'lucide-react';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const { tasks, fetchTasks, addTask, updateTask, deleteTask } = useTasks();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const quadrants = [
    {
      title: '重要且紧急',
      description: '立即处理',
      color: 'bg-red-50 border-2 border-red-200',
      filter: (t: Task) => t.isImportant && t.isUrgent
    },
    {
      title: '重要不紧急',
      description: '计划执行',
      color: 'bg-blue-50 border-2 border-blue-200',
      filter: (t: Task) => t.isImportant && !t.isUrgent
    },
    {
      title: '不重要紧急',
      description: '授权他人',
      color: 'bg-amber-50 border-2 border-amber-200',
      filter: (t: Task) => !t.isImportant && t.isUrgent
    },
    {
      title: '不重要不紧急',
      description: '尽量减少',
      color: 'bg-gray-50 border-2 border-gray-200',
      filter: (t: Task) => !t.isImportant && !t.isUrgent
    }
  ];

  const handleAddTask = () => {
    setEditingTask(undefined);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData);
    } else {
      addTask(taskData);
    }
  };

  const handleToggleComplete = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      updateTask(id, { isCompleted: !task.isCompleted });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-gray-900">四象限 Todo</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-gray-600">
                <User size={20} />
                <span className="text-sm">{user?.email}</span>
              </div>
              <button
                onClick={signOut}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut size={18} />
                <span className="text-sm">退出</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">我的任务</h2>
            <p className="text-gray-600 mt-1">按重要性和紧急性组织您的工作</p>
          </div>
          <button
            onClick={handleAddTask}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
          >
            <Plus size={20} />
            添加任务
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quadrants.map((quadrant, index) => (
            <Quadrant
              key={index}
              title={quadrant.title}
              description={quadrant.description}
              color={quadrant.color}
              tasks={tasks.filter(quadrant.filter)}
              onToggleComplete={handleToggleComplete}
              onEdit={handleEditTask}
              onDelete={deleteTask}
            />
          ))}
        </div>
      </main>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        editingTask={editingTask}
      />
    </div>
  );
}
