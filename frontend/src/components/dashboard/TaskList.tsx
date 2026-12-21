import React from 'react';
import {
  CalendarCheck2,
  CalendarRange,
  CheckCircle2,
  Inbox,
  Plus,
  Search,
  Star,
} from 'lucide-react';
import { ITask } from '../../interface/interfaces';
import TaskItem from '../TaskItem';

interface TaskListProps {
  activeTab: string;
  filteredTasks: ITask[];
  showTaskMenu: string | null;
  setShowTaskMenu: (id: string | null) => void;
  toggleTaskCompletion: (id: string) => void;
  toggleTaskImportance: (id: string) => void;
  deleteTask: (id: string) => void;
  editTask: (task: ITask) => void;
  onAddTask?: () => void;
  searchQuery?: string;
  onClearSearch?: () => void;
}

const COMPLETED_PAGE_SIZE = 20;
const COMPLETED_BUCKETS = ['Today', 'Yesterday', 'This Week', 'Earlier'] as const;
type CompletedBucket = (typeof COMPLETED_BUCKETS)[number];

const TaskList: React.FC<TaskListProps> = ({
  activeTab,
  filteredTasks,
  showTaskMenu,
  setShowTaskMenu,
  toggleTaskCompletion,
  toggleTaskImportance,
  deleteTask,
  editTask,
  onAddTask,
  searchQuery,
  onClearSearch,
}) => {
  const [completedLimit, setCompletedLimit] = React.useState(COMPLETED_PAGE_SIZE);

  React.useEffect(() => {
    setCompletedLimit(COMPLETED_PAGE_SIZE);
  }, [activeTab, searchQuery]);
  const isTaskOverdue = (task: ITask) => {
    if (!task.dueDate || task.completed) return false;

    const now = new Date();
    const taskDate = new Date(task.dueDate);

    if (task.dueTime) {
      const [timeStr, period] = task.dueTime.split(' ');
      let [hours] = timeStr.split(':').map(Number);
      const minutes = Number(timeStr.split(':')[1]);

      if (period === 'PM' && hours < 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      taskDate.setHours(hours, minutes);
      return taskDate.getTime() < now.getTime();
    } else {
      const todayDate = new Date();
      todayDate.setHours(0, 0, 0, 0);
      taskDate.setHours(0, 0, 0, 0);
      return taskDate.getTime() < todayDate.getTime();
    }
  };

  const getGroupedTasks = () => {
    if (activeTab !== 'upcoming') return null;

    const grouped: { [key: string]: ITask[] } = {};

    filteredTasks.forEach((task) => {
      if (task.dueDate) {
        const dateStr = new Date(task.dueDate).toDateString();
        if (!grouped[dateStr]) {
          grouped[dateStr] = [];
        }
        grouped[dateStr].push(task);
      }
    });

    return grouped;
  };

  const groupedTasks = getGroupedTasks();

  const getCompletedGroups = () => {
    if (activeTab !== 'completed') return null;

    const getTimestamp = (task: ITask) => {
      const raw = task.updated_at || task.created_at;
      if (!raw) return 0;
      const ms = new Date(raw).getTime();
      return Number.isNaN(ms) ? 0 : ms;
    };

    const sorted = [...filteredTasks].sort((a, b) => getTimestamp(b) - getTimestamp(a));
    const visible = sorted.slice(0, completedLimit);
    const remainingCount = sorted.length - visible.length;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 6);

    const buckets: Record<CompletedBucket, ITask[]> = {
      Today: [],
      Yesterday: [],
      'This Week': [],
      Earlier: [],
    };

    visible.forEach((task) => {
      const ts = getTimestamp(task);
      if (ts >= todayStart.getTime()) {
        buckets.Today.push(task);
      } else if (ts >= yesterdayStart.getTime()) {
        buckets.Yesterday.push(task);
      } else if (ts >= weekStart.getTime()) {
        buckets['This Week'].push(task);
      } else {
        buckets.Earlier.push(task);
      }
    });

    return { buckets, remainingCount };
  };

  const completedGroups = getCompletedGroups();

  const formatDeadline = (dueDate: Date | null, dueTime: string | undefined) => {
    if (!dueDate) return '';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const taskDate = new Date(dueDate);
    taskDate.setHours(0, 0, 0, 0);

    let dateStr = '';

    if (taskDate.getTime() === today.getTime()) {
      dateStr = 'Today';
    } else if (taskDate.getTime() === tomorrow.getTime()) {
      dateStr = 'Tomorrow';
    } else {
      dateStr = taskDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: taskDate.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
      });
    }

    if (dueTime) {
      dateStr += ` at ${dueTime}`;
    }

    return dateStr;
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const taskDate = new Date(date);
    taskDate.setHours(0, 0, 0, 0);

    if (taskDate.getTime() === today.getTime()) {
      return 'Today';
    } else if (taskDate.getTime() === tomorrow.getTime()) {
      return 'Tomorrow';
    } else {
      return new Date(date).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });
    }
  };

  if (filteredTasks.length === 0) {
    const trimmedQuery = searchQuery?.trim() || '';

    const emptyConfig = trimmedQuery
      ? {
          icon: Search,
          iconClass: 'bg-slate-100 text-slate-500',
          title: 'No matching tasks',
          description: `Nothing matched "${trimmedQuery}". Try a different keyword.`,
          actionLabel: 'Clear search',
          isSecondary: true,
          onAction: onClearSearch,
        }
      : activeTab === 'today'
      ? {
          icon: CalendarCheck2,
          iconClass: 'bg-[#007AFF]/10 text-[#007AFF]',
          title: 'All clear for today',
          description: 'You have no tasks due today. Add one to map out your day.',
          actionLabel: 'Add a task',
          isSecondary: false,
          onAction: onAddTask,
        }
      : activeTab === 'upcoming'
      ? {
          icon: CalendarRange,
          iconClass: 'bg-[#007AFF]/10 text-[#007AFF]',
          title: 'No upcoming deadlines',
          description: 'Tasks with future due dates will appear here grouped by day.',
          actionLabel: 'Schedule a task',
          isSecondary: false,
          onAction: onAddTask,
        }
      : activeTab === 'important'
      ? {
          icon: Star,
          iconClass: 'bg-amber-50 text-amber-500',
          title: 'No important tasks',
          description: 'Mark high-priority tasks as important to keep them front and center.',
          actionLabel: 'Add a task',
          isSecondary: false,
          onAction: onAddTask,
        }
      : activeTab === 'completed'
      ? {
          icon: CheckCircle2,
          iconClass: 'bg-[#28C858]/10 text-[#28C858]',
          title: 'No completed tasks yet',
          description: 'Check off tasks as you finish them to track your progress here.',
          actionLabel: '',
          isSecondary: false,
          onAction: undefined,
        }
      : {
          icon: Inbox,
          iconClass: 'bg-[#007AFF]/10 text-[#007AFF]',
          title: 'Your task list is empty',
          description: 'Capture your first to-do with a deadline or priority to get started.',
          actionLabel: 'Add your first task',
          isSecondary: false,
          onAction: onAddTask,
        };

    const EmptyIcon = emptyConfig.icon;

    return (
      <div className="border border-dashed border-slate-300/90 bg-white/75 rounded-2xl py-12 px-6 text-center max-w-lg mx-auto mt-4 animate-fade-in">
        <div
          className={`w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center ${emptyConfig.iconClass}`}
        >
          <EmptyIcon size={24} strokeWidth={1.9} aria-hidden="true" />
        </div>
        <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#252b42]">
          {emptyConfig.title}
        </h3>
        <p className="text-sm text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
          {emptyConfig.description}
        </p>
        {emptyConfig.onAction && emptyConfig.actionLabel && (
          <button
            type="button"
            onClick={emptyConfig.onAction}
            className={
              emptyConfig.isSecondary
                ? 'mt-5 inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-[#252b42] border border-slate-200 text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2'
                : 'mt-5 inline-flex items-center gap-2 bg-[#007AFF] hover:bg-[#0066D6] active:bg-[#0057B8] text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-blue-500/20 transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2'
            }
          >
            {!emptyConfig.isSecondary && <Plus size={16} />}
            {emptyConfig.actionLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {completedGroups ? (
        <>
          {COMPLETED_BUCKETS.map((bucket) => {
            const items = completedGroups.buckets[bucket];
            if (items.length === 0) return null;
            return (
              <div key={bucket} className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 sticky top-0 bg-[#F6F9FC]/90 backdrop-blur-sm py-2 z-10">
                  {bucket} · {items.length}
                </h3>
                <div className="space-y-3">
                  {items.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      toggleTaskCompletion={toggleTaskCompletion}
                      toggleTaskImportance={toggleTaskImportance}
                      deleteTask={deleteTask}
                      editTask={editTask}
                      showTaskMenu={showTaskMenu}
                      setShowTaskMenu={setShowTaskMenu}
                      deadline={formatDeadline(task.dueDate, task.dueTime)}
                      isOverdue={false}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {completedGroups.remainingCount > 0 && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setCompletedLimit((prev) => prev + COMPLETED_PAGE_SIZE)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-600 hover:text-[#252b42] shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
              >
                Show more ({completedGroups.remainingCount} more)
              </button>
            </div>
          )}
        </>
      ) : groupedTasks ? (
        Object.keys(groupedTasks)
          .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
          .map((dateStr) => (
            <div key={dateStr} className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 sticky top-0 bg-[#F6F9FC]/90 backdrop-blur-sm py-2 z-10">
                {formatDate(new Date(dateStr))}
              </h3>
              <div className="space-y-3">
                {groupedTasks[dateStr].map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    toggleTaskCompletion={toggleTaskCompletion}
                    toggleTaskImportance={toggleTaskImportance}
                    deleteTask={deleteTask}
                    editTask={editTask}
                    showTaskMenu={showTaskMenu}
                    setShowTaskMenu={setShowTaskMenu}
                    deadline={formatDeadline(task.dueDate, task.dueTime)}
                    isOverdue={isTaskOverdue(task)}
                  />
                ))}
              </div>
            </div>
          ))
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              toggleTaskCompletion={toggleTaskCompletion}
              toggleTaskImportance={toggleTaskImportance}
              deleteTask={deleteTask}
              editTask={editTask}
              showTaskMenu={showTaskMenu}
              setShowTaskMenu={setShowTaskMenu}
              deadline={formatDeadline(task.dueDate, task.dueTime)}
              isOverdue={isTaskOverdue(task)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;
