import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import type { Task } from '@/lib/types';

interface TaskItemProps {
  task: Task;
  onToggle?: (taskId: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export function TaskItem({ task, onToggle, onEdit, onDelete, canEdit, canDelete }: TaskItemProps) {
  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getPriorityLabel = (priority: Task['priority']) => {
    return priority.toUpperCase();
  };

  const formatDate = (date: Date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate();
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${month} ${day}, ${hour}:${minute}`;
  };

  return (
    <div className="flex items-start gap-3 pb-4 border-b border-border last:border-b-0 last:pb-0">
      <Checkbox
        checked={task.status === 'completed'}
        onCheckedChange={() => onToggle?.(task.id)}
        className="mt-1"
        disabled={!onToggle}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-sm font-medium leading-tight ${
              task.status === 'completed' ? 'text-muted-foreground line-through' : 'text-foreground'
            }`}
          >
            {task.title}
          </p>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>
              {getPriorityLabel(task.priority)}
            </Badge>
            {canEdit && onEdit ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => onEdit(task)}
              >
                <Pencil className="w-3.5 h-3.5" />
              </Button>
            ) : null}
            {canDelete && onDelete ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive"
                onClick={() => onDelete(task)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            ) : null}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">{formatDate(task.dueDate)}</p>
          <span className="text-xs text-muted-foreground">{task.assignedTo}</span>
        </div>
      </div>
    </div>
  );
}
