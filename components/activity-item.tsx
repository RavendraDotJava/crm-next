import { Mail, CheckCircle, Award, Zap, Pencil, Trash2 } from 'lucide-react';
import type { Activity } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ActivityItemProps {
  activity: Activity;
  canEdit?: boolean;
  canDelete?: boolean;
  onEdit?: (activity: Activity) => void;
  onDelete?: (activity: Activity) => void;
}

export function ActivityItem({
  activity,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: ActivityItemProps) {
  const getIcon = () => {
    switch (activity.type) {
      case 'move':
        return <Award className="size-5" />;
      case 'campaign':
        return <Mail className="size-5" />;
      case 'task':
        return <CheckCircle className="size-5" />;
      case 'opportunity':
        return <Zap className="size-5" />;
      default:
        return <Zap className="size-5" />;
    }
  };

  const iconShell = () => {
    switch (activity.type) {
      case 'move':
        return 'bg-blue-500/15 text-blue-600 dark:bg-blue-400/15 dark:text-blue-300';
      case 'campaign':
        return 'bg-violet-500/15 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300';
      case 'task':
        return 'bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300';
      case 'opportunity':
        return 'bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-200';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

  const showActions = (canEdit && onEdit) || (canDelete && onDelete);

  return (
    <div className="group flex gap-4 border-b border-border/60 py-4 transition-colors last:border-b-0 last:pb-0 hover:bg-muted/30 sm:rounded-lg sm:px-2">
      <div
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 motion-reduce:group-hover:scale-100',
          iconShell(),
        )}
      >
        {getIcon()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{activity.title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{activity.description}</p>
        <p className="mt-2 text-xs text-muted-foreground">{formatTime(activity.timestamp)}</p>
      </div>
      {showActions ? (
        <div className="flex shrink-0 flex-col gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
          {canEdit && onEdit ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 rounded-lg"
              title="Edit"
              onClick={() => onEdit(activity)}
            >
              <Pencil className="size-4" />
            </Button>
          ) : null}
          {canDelete && onDelete ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 rounded-lg text-destructive hover:text-destructive"
              title="Delete"
              onClick={() => onDelete(activity)}
            >
              <Trash2 className="size-4" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
