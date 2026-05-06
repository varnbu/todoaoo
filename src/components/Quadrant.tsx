import { Task } from '@/types';
import TaskCard from './TaskCard';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

interface QuadrantProps {
  id: string;
  title: string;
  description: string;
  color: string;
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export default function Quadrant({ 
  id,
  title, 
  description, 
  color, 
  tasks, 
  onToggleComplete, 
  onEdit, 
  onDelete 
}: QuadrantProps) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const taskIds = tasks.map(task => task.id);

  return (
    <div 
      ref={setNodeRef}
      className={`rounded-xl p-4 transition-all duration-200 ${color} ${isOver ? 'ring-4 ring-offset-2 ring-blue-400 scale-[1.02]' : ''}`}
    >
      <div className="mb-4">
        <h3 className="font-semibold text-gray-800">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-3 min-h-[100px]">
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              拖拽任务到这里
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
}
