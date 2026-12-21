import Portal from './ui/Portal';
import React from 'react';
import { Calendar, Check, MoreHorizontal, Pencil, Star, Trash2 } from 'lucide-react';
import { ITask } from '../interface/interfaces';
import { cn } from '@/lib/utils';

interface TaskItemProps {
  task: ITask;
  toggleTaskCompletion: (id: string) => void;
  toggleTaskImportance: (id: string) => void;
  deleteTask: (id: string) => void;
  editTask: (task: ITask) => void;
  showTaskMenu: string | null;
  setShowTaskMenu: (id: string | null) => void;
  projectName?: string;
  deadline?: string;
  isOverdue: boolean;
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  toggleTaskCompletion,
  deleteTask,
  editTask,
  showTaskMenu,
  setShowTaskMenu,
  deadline,
  isOverdue,
}) => {
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const isMenuOpen = showTaskMenu === task.id;

  React.useEffect(() => {
    if (!isMenuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        menuButtonRef.current &&
        !menuButtonRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setShowTaskMenu(null);
      }
    }

    const closeMenu = () => setShowTaskMenu(null);
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', closeMenu);
    window.addEventListener('scroll', closeMenu, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
    };
  }, [isMenuOpen, setShowTaskMenu]);

  const rect = menuButtonRef.current?.getBoundingClientRect();
  const menuWidth = 176;
  const estimatedMenuHeight = 96;
  const menuPosition = rect
    ? (() => {
        const openAbove = rect.bottom + estimatedMenuHeight + 12 > window.innerHeight;
        const top = openAbove
          ? Math.max(8, rect.top - estimatedMenuHeight - 6)
          : rect.bottom + 6;
        const left = Math.min(
          window.innerWidth - menuWidth - 8,
          Math.max(8, rect.right - menuWidth)
        );
        return { top, left };
      })()
    : null;

  return (
    <div
      className={cn(
        'bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[box-shadow,opacity,transform,border-color] duration-200',
        task.completed && 'opacity-70 bg-slate-50/70',
        isMenuOpen && 'ring-2 ring-[#007AFF]/20 border-[#007AFF]/40'
      )}
    >
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? `Mark "${task.title}" incomplete`
              : `Mark "${task.title}" complete`
          }
          onClick={() => toggleTaskCompletion(task.id)}
          className={cn(
            'mt-0.5 shrink-0 h-5 w-5 rounded-full flex items-center justify-center border-2 transition-[background-color,border-color,transform] duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2',
            task.completed
              ? 'bg-[#28C858] border-[#28C858] text-white'
              : 'border-slate-300 hover:border-[#007AFF] bg-white'
          )}
        >
          {task.completed && <Check size={12} strokeWidth={3} />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={cn(
                'text-sm sm:text-[15px] font-semibold text-[#252b42] break-words leading-snug',
                task.completed && 'line-through text-slate-400 font-medium'
              )}
            >
              {task.title}
            </h3>

            <div className="flex items-center gap-1 shrink-0">
              {task.important && (
                <Star
                  size={16}
                  fill="currentColor"
                  className="text-amber-400"
                  aria-label="Important"
                />
              )}

              <div className="relative">
                <button
                  type="button"
                  aria-label="Task options"
                  aria-expanded={isMenuOpen}
                  className="text-slate-400 hover:text-slate-700 p-2 -m-1 rounded-lg hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowTaskMenu(isMenuOpen ? null : task.id);
                  }}
                  ref={menuButtonRef}
                >
                  <MoreHorizontal size={16} />
                </button>

                {isMenuOpen && menuPosition && (
                  <Portal>
                    <div
                      ref={menuRef}
                      className="fixed bg-white rounded-xl shadow-lg border border-slate-200/80 py-1.5 animate-in"
                      style={{
                        zIndex: 9999,
                        width: `${menuWidth}px`,
                        top: menuPosition.top,
                        left: menuPosition.left,
                      }}
                    >
                      <button
                        type="button"
                        className="w-full text-left px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          editTask(task);
                          setShowTaskMenu(null);
                        }}
                      >
                        <Pencil size={15} className="text-slate-500" />
                        Edit Task
                      </button>
                      <button
                        type="button"
                        className="w-full text-left px-3.5 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          deleteTask(task.id);
                          setShowTaskMenu(null);
                        }}
                      >
                        <Trash2 size={15} />
                        Delete Task
                      </button>
                    </div>
                  </Portal>
                )}
              </div>
            </div>
          </div>

          {task.description && (
            <p
              className={cn(
                'text-sm text-slate-500 mt-1 break-words leading-relaxed',
                task.completed && 'text-slate-400'
              )}
            >
              {task.description}
            </p>
          )}

          {deadline && (
            <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 font-medium',
                  isOverdue && !task.completed ? 'text-red-600' : 'text-slate-500'
                )}
              >
                <Calendar size={13} aria-hidden="true" />
                {deadline}
              </span>
              {isOverdue && !task.completed && (
                <span className="bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                  Overdue
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskItem;
