import type { Task } from '@/lib/types';

interface CalendarProps {
  currentMonth: Date;
  tasks: Task[];
}

export function Calendar({ currentMonth, tasks }: CalendarProps) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // Get first day of month and number of days
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Create array of dates
  const dates = [];
  for (let i = 0; i < firstDay; i++) {
    dates.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    dates.push(new Date(year, month, i));
  }

  const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  const getTasksForDate = (date: Date) => {
    return tasks.filter((task) => {
      const taskDate = new Date(task.dueDate);
      return (
        taskDate.getFullYear() === date.getFullYear() &&
        taskDate.getMonth() === date.getMonth() &&
        taskDate.getDate() === date.getDate()
      );
    });
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  };

  return (
    <div>
      {/* Week days header */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {dates.map((date, idx) => {
          if (!date) {
            return <div key={`empty-${idx}`} className="aspect-square" />;
          }

          const dayTasks = getTasksForDate(date);
          const isDayToday = isToday(date);

          return (
            <div
              key={date.toISOString()}
              className={`aspect-square rounded-lg border-2 p-1 transition-colors flex flex-col items-center justify-center text-center cursor-pointer ${
                isDayToday
                  ? 'border-primary bg-primary/10'
                  : dayTasks.length > 0
                  ? 'border-primary/30 bg-primary/5'
                  : 'border-border hover:border-primary/20'
              }`}
            >
              <span
                className={`text-sm font-semibold ${
                  isDayToday ? 'text-primary' : 'text-foreground'
                }`}
              >
                {date.getDate()}
              </span>
              {dayTasks.length > 0 && (
                <div className="flex gap-0.5 mt-0.5">
                  {dayTasks.slice(0, 2).map((_, i) => (
                    <div
                      key={i}
                      className={`w-1 h-1 rounded-full ${
                        dayTasks[i]?.priority === 'high' ? 'bg-red-500' : 'bg-primary/50'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
