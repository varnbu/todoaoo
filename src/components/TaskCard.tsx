import { Task } from '@/types';
import { Check, Edit2, Trash2 } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  return (
    <div className={`bg-white rounded-lg p-4 shadow-sm border transition-all duration-200 hover:shadow-md ${task.isCompleted ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className={`font-medium ${task.isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="mt-1 text-sm text-gray-600">{task.description}</p>
          )}
        </div>
        <div className="flex gap-1 ml-2">
          <button
            onClick={() => onToggleComplete(task.id)}
            className={`p-1.5 rounded-full transition-colors ${
              task.isCompleted 
                ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                : 'text-gray-400 hover:text-green-600 hover:bg-green-50'
            }`}
            title={task.isCompleted ? '标记未完成' : '标记完成'}
          >
            <Check size={16} />
          </button>
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-full text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            title="编辑"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="删除"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
