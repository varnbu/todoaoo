import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTasks } from '@/hooks/useTasks';
import { Task } from '@/types';
import Quadrant from '@/components/Quadrant';
import TaskModal from '@/components/TaskModal';
import { Plus, LogOut, User, GripVertical } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';

const QUADRANT_IDS = {
  IMPORTANT_URGENT: 'important-urgent',
  IMPORTANT_NOT_URGENT: 'important-not-urgent',
  NOT_IMPORTANT_URGENT: 'not-important-urgent',
  NOT_IMPORTANT_NOT_URGENT: 'not-important-not-urgent',
} as const;

type QuadrantId = typeof QUADRANT_IDS[keyof typeof QUADRANT_IDS];

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const { tasks, fetchTasks, addTask, updateTask, deleteTask, reorderTasks } = useTasks();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const getQuadrantForTask = (task: Task): QuadrantId => {
    if (task.isImportant && task.isUrgent) return QUADRANT_IDS.IMPORTANT_URGENT;
    if (task.isImportant && !task.isUrgent) return QUADRANT_IDS.IMPORTANT_NOT_URGENT;
    if (!task.isImportant && task.isUrgent) return QUADRANT_IDS.NOT_IMPORTANT_URGENT;
    return QUADRANT_IDS.NOT_IMPORTANT_NOT_URGENT;
  };

  const getTasksForQuadrant = (quadrantId: QuadrantId) => {
    return tasks
      .filter(task => getQuadrantForTask(task) === quadrantId)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  };

  const getQuadrantConfig = (quadrantId: QuadrantId) => {
    const configs = {
      [QUADRANT_IDS.IMPORTANT_URGENT]: {
        title: '重要且紧急',
        description: '立即处理',
        color: 'bg-red-50 border-2 border-red-200',
      },
      [QUADRANT_IDS.IMPORTANT_NOT_URGENT]: {
        title: '重要不紧急',
        description: '计划执行',
        color: 'bg-blue-50 border-2 border-blue-200',
      },
      [QUADRANT_IDS.NOT_IMPORTANT_URGENT]: {
        title: '不重要紧急',
        description: '授权他人',
        color: 'bg-amber-50 border-2 border-amber-200',
      },
      [QUADRANT_IDS.NOT_IMPORTANT_NOT_URGENT]: {
        title: '不重要不紧急',
        description: '尽量减少',
        color: 'bg-gray-50 border-2 border-gray-200',
      },
    };
    return configs[quadrantId];
  };

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const activeTask = tasks.find(task => task.id === activeId);
    if (!activeTask) return;

    const isOverQuadrant = Object.values(QUADRANT_IDS).includes(overId as QuadrantId);

    if (isOverQuadrant) {
      let newImportant = activeTask.isImportant;
      let newUrgent = activeTask.isUrgent;

      switch (overId as QuadrantId) {
        case QUADRANT_IDS.IMPORTANT_URGENT:
          newImportant = true;
          newUrgent = true;
          break;
        case QUADRANT_IDS.IMPORTANT_NOT_URGENT:
          newImportant = true;
          newUrgent = false;
          break;
        case QUADRANT_IDS.NOT_IMPORTANT_URGENT:
          newImportant = false;
          newUrgent = true;
          break;
        case QUADRANT_IDS.NOT_IMPORTANT_NOT_URGENT:
          newImportant = false;
          newUrgent = false;
          break;
      }

      updateTask(activeId, { isImportant: newImportant, isUrgent: newUrgent });
    } else {
      const activeQuadrant = getQuadrantForTask(activeTask);
      const overTask = tasks.find(t => t.id === overId);
      if (!overTask) return;
      
      const overQuadrant = getQuadrantForTask(overTask);

      if (activeQuadrant === overQuadrant) {
        const quadrantTasks = getTasksForQuadrant(activeQuadrant);
        const oldIndex = quadrantTasks.findIndex(t => t.id === activeId);
        const newIndex = quadrantTasks.findIndex(t => t.id === overId);

        if (oldIndex !== newIndex) {
          const updatedTasks = arrayMove(quadrantTasks, oldIndex, newIndex);
          reorderTasks(updatedTasks.map(t => t.id));
        }
      } else {
        let newImportant = activeTask.isImportant;
        let newUrgent = activeTask.isUrgent;

        switch (overQuadrant) {
          case QUADRANT_IDS.IMPORTANT_URGENT:
            newImportant = true;
            newUrgent = true;
            break;
          case QUADRANT_IDS.IMPORTANT_NOT_URGENT:
            newImportant = true;
            newUrgent = false;
            break;
          case QUADRANT_IDS.NOT_IMPORTANT_URGENT:
            newImportant = false;
            newUrgent = true;
            break;
          case QUADRANT_IDS.NOT_IMPORTANT_NOT_URGENT:
            newImportant = false;
            newUrgent = false;
            break;
        }

        updateTask(activeId, { isImportant: newImportant, isUrgent: newUrgent });
      }
    }
  };

  const handleAddTask = () => {
    setEditingTask(undefined);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => {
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

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null;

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
            <p className="text-gray-600 mt-1">按重要性和紧急性组织您的工作，拖拽任务到不同象限或调整顺序</p>
          </div>
          <button
            onClick={handleAddTask}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
          >
            <Plus size={20} />
            添加任务
          </button>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.values(QUADRANT_IDS).map((quadrantId) => {
              const config = getQuadrantConfig(quadrantId);
              const quadrantTasks = getTasksForQuadrant(quadrantId);
              return (
                <Quadrant
                  key={quadrantId}
                  id={quadrantId}
                  title={config.title}
                  description={config.description}
                  color={config.color}
                  tasks={quadrantTasks}
                  onToggleComplete={handleToggleComplete}
                  onEdit={handleEditTask}
                  onDelete={deleteTask}
                />
              );
            })}
          </div>

          <DragOverlay>
            {activeTask ? (
              <div className="bg-white rounded-lg p-4 shadow-xl border-2 border-blue-400 opacity-90 scale-105 rotate-1">
                <div className="flex items-start gap-2">
                  <div className="text-gray-400 pt-0.5">
                    <GripVertical size={18} />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{activeTask.title}</h3>
                    {activeTask.description && (
                      <p className="mt-1 text-sm text-gray-600 truncate">{activeTask.description}</p>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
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
