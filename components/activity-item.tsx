import { Mail, CheckCircle, Award, Zap } from 'lucide-react';
import type { Activity } from '@/lib/types';

interface ActivityItemProps {
  activity: Activity;
}

export function ActivityItem({ activity }: ActivityItemProps) {
  const getIcon = () => {
    switch (activity.type) {
      case 'move':
        return <Award className="w-5 h-5" />;
      case 'campaign':
        return <Mail className="w-5 h-5" />;
      case 'task':
        return <CheckCircle className="w-5 h-5" />;
      case 'opportunity':
        return <Zap className="w-5 h-5" />;
      default:
        return <Zap className="w-5 h-5" />;
    }
  };

  const getIconColor = () => {
    switch (activity.type) {
      case 'move':
        return 'bg-blue-100 text-blue-600';
      case 'campaign':
        return 'bg-purple-100 text-purple-600';
      case 'task':
        return 'bg-green-100 text-green-600';
      case 'opportunity':
        return 'bg-yellow-100 text-yellow-600';
      default:
        return 'bg-gray-100 text-gray-600';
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
    
    // Use consistent date format: MM/DD/YYYY
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

  return (
    <div className="flex gap-4 pb-4 border-b border-border last:border-b-0 last:pb-0">
      <div className={`p-2 rounded-lg ${getIconColor()} flex-shrink-0`}>
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">{activity.title}</p>
        <p className="text-sm text-muted-foreground mt-0.5">{activity.description}</p>
        <p className="text-xs text-muted-foreground mt-2">{formatTime(activity.timestamp)}</p>
      </div>
    </div>
  );
}
