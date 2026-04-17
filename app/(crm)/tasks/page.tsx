'use client';

import { useState } from 'react';
import { Search, Filter, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/app-layout';
import { TaskItem } from '@/components/task-item';
import { useCRM } from '@/lib/context';
import { AddTaskModal } from '@/components/modals/add-task-modal';
import { Calendar } from './components/calendar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { Task } from '@/lib/types';

export default function TasksPage() {
  const { tasks, updateTask, deleteTask, can } = useCRM();
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [addOpen, setAddOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const pendingTasks = filteredTasks.filter((t) => t.status === 'pending');
  const inProgressTasks = filteredTasks.filter((t) => t.status === 'in-progress');
  const completedTasks = filteredTasks.filter((t) => t.status === 'completed');

  const handleToggleTask = async (taskId: string) => {
    if (!can('tasks', 'update')) return;
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      await updateTask(taskId, {
        status: task.status === 'completed' ? 'pending' : 'completed',
      });
    }
  };

  const pendingCount = tasks.filter((t) => t.status === 'pending').length;

  const formatMonthYear = (date: Date) => {
    const months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const taskItemProps = {
    onToggle: can('tasks', 'update') ? handleToggleTask : undefined,
    onEdit: can('tasks', 'update') ? (t: Task) => setEditTask(t) : undefined,
    onDelete: can('tasks', 'delete') ? (t: Task) => setDeleteTarget(t) : undefined,
    canEdit: can('tasks', 'update'),
    canDelete: can('tasks', 'delete'),
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteTask(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <AppLayout>
      <div className="p-8 space-y-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Tasks & Schedule</h1>
            <p className="text-muted-foreground mt-2">
              Manage your curated flow and upcoming high-value meetings
            </p>
          </div>
          {can('tasks', 'create') ? (
            <Button
              onClick={() => {
                setEditTask(null);
                setAddOpen(true);
              }}
              className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
            >
              <Plus className="w-4 h-4" />
              New Task
            </Button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex gap-4 items-end flex-wrap">
              <div className="flex-1 min-w-xs relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search curated tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border/60 bg-muted/50 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary/40 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
              <Button variant="outline" className="gap-2">
                <Filter className="w-4 h-4" />
                Filter
              </Button>
            </div>

            <div className="flex gap-2 flex-wrap">
              {[
                { value: 'all' as const, label: 'All Tasks' },
                { value: 'high' as const, label: 'High Priority' },
                { value: 'medium' as const, label: 'Medium' },
                { value: 'low' as const, label: 'Low' },
              ].map((option) => (
                <Button
                  key={option.value}
                  variant={priorityFilter === option.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPriorityFilter(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>

            {pendingTasks.length > 0 && (
              <Card className="border-border/60 bg-card p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <span>✓</span> Curated Focus
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">{pendingCount} Pending</p>
                </div>
                <div className="space-y-3">
                  {pendingTasks.map((task) => (
                    <TaskItem key={task.id} task={task} {...taskItemProps} />
                  ))}
                </div>
              </Card>
            )}

            {inProgressTasks.length > 0 && (
              <Card className="border-border/60 bg-card p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-foreground">In Progress</h2>
                </div>
                <div className="space-y-3">
                  {inProgressTasks.map((task) => (
                    <TaskItem key={task.id} task={task} {...taskItemProps} />
                  ))}
                </div>
              </Card>
            )}

            {completedTasks.length > 0 && (
              <Card className="border-border/60 bg-card p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-foreground">Completed</h2>
                </div>
                <div className="space-y-3">
                  {completedTasks.map((task) => (
                    <TaskItem key={task.id} task={task} {...taskItemProps} />
                  ))}
                </div>
              </Card>
            )}

            {filteredTasks.length === 0 && (
              <Card className="border-border/60 bg-card p-12 text-center">
                <p className="text-muted-foreground text-lg">No tasks found</p>
              </Card>
            )}
          </div>

          <div className="space-y-4">
            <Card className="border-border/60 bg-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-foreground">{formatMonthYear(currentMonth)}</h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentMonth(
                        new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
                      )
                    }
                    className="p-1 hover:bg-muted rounded transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentMonth(
                        new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
                      )
                    }
                    className="p-1 hover:bg-muted rounded transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <Calendar currentMonth={currentMonth} tasks={tasks} />

              <div className="mt-6 p-4 bg-purple-50 border border-purple-100 rounded-lg">
                <p className="text-sm font-semibold text-purple-900 flex items-center gap-2">
                  <span>💡</span> Intelligence Insight
                </p>
                <p className="text-xs text-purple-700 mt-2 leading-relaxed">
                  You have 3 meetings scheduled for Wednesday. Consider moving &quot;Proposal Prep&quot; to
                  Tuesday morning to maximize focus time.
                </p>
                <button
                  type="button"
                  className="text-xs text-purple-600 font-semibold mt-3 hover:text-purple-700"
                >
                  Action Insight →
                </button>
              </div>
            </Card>
          </div>
        </div>

        <AddTaskModal
          open={addOpen || !!editTask}
          onOpenChange={(o) => {
            if (!o) {
              setEditTask(null);
              setAddOpen(false);
            }
          }}
          task={editTask}
        />

        <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete task?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove &quot;{deleteTarget?.title}&quot;.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDelete}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppLayout>
  );
}
