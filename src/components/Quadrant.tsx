import { Task } from '@/types';
import TaskCard from './TaskCard';

interface QuadrantProps {
  title: string;
  description: string;
  color: string;
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export default function Quadrant({ 
  title, 
  description, 
  color, 
  tasks, 
  onToggleComplete, 
  onEdit, 
  onDelete 
}: QuadrantProps) {
  return (
    <div className={`rounded-xl p-4 ${color}`}>
      <div className="mb-4">
        <h3 className="font-semibold text-gray-800">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            暂无任务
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
    </div>
  );
}
