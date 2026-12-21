import React, { useState } from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Folder,
  Star,
  X,
} from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { IProject } from '@/interface/interfaces';
import { cn } from '@/lib/utils';
import api from '@/middleware/api';
import { useAuth } from '@/hooks/useAuth';

interface TaskFormState {
  id?: string;
  title: string;
  description: string;
  dueDate: Date | null;
  dueTime: string;
  important?: boolean;
  completed?: boolean;
  userId: string;
  project?: number | null;
}

interface AddTaskModalProps {
  isEditMode: boolean;
  taskData: TaskFormState;
  setTaskData: React.Dispatch<React.SetStateAction<TaskFormState>>;
  handleSubmit: () => void;
  closeModal: () => void;
  userId: string;
  errorMessage: string | null;
  projects?: IProject[];
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const to24Hour = (dueTime: string): string => {
  if (!dueTime) return '';
  const match = dueTime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return '';
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return `${String(hours).padStart(2, '0')}:${minutes}`;
};

const to12Hour = (time24: string): string => {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return '';
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${mStr || '00'} ${period}`;
};

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const startOfDay = (date: Date): Date => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const AddTaskModal: React.FC<AddTaskModalProps> = ({
  isEditMode,
  taskData,
  setTaskData,
  handleSubmit: parentHandleSubmit,
  closeModal,
  userId,
  errorMessage,
  projects = [],
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [showCalendar, setShowCalendar] = useState(false);
  const [showProjectMenu, setShowProjectMenu] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    taskData.dueDate ? new Date(taskData.dueDate) : null
  );
  const [time24, setTime24] = useState<string>(() => to24Hour(taskData.dueTime));
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const base = taskData.dueDate ? new Date(taskData.dueDate) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [dateError, setDateError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const effectiveUserId =
    userId || user?.id || localStorage.getItem('user_id') || taskData.userId || '';

  const validateDeadline = (date: Date | null, timeValue: string): string | null => {
    if (!date) return null;
    const today = startOfDay(new Date());
    const chosen = startOfDay(date);
    if (chosen < today) return 'Due date cannot be in the past.';

    if (timeValue && isSameDay(chosen, today)) {
      const [h, m] = timeValue.split(':').map(Number);
      const deadlineDate = new Date(date);
      deadlineDate.setHours(h, m, 0, 0);
      if (deadlineDate < new Date()) return 'Task time cannot be in the past.';
    }
    return null;
  };

  const applyDateAndTime = (date: Date | null, nextTime24: string) => {
    setSelectedDate(date);
    setTime24(nextTime24);
    setDateError(validateDeadline(date, nextTime24));
    setTaskData((prev) => ({
      ...prev,
      userId: effectiveUserId || prev.userId,
      dueDate: date,
      dueTime: date && nextTime24 ? to12Hour(nextTime24) : '',
    }));
  };

  const clearDeadline = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    applyDateAndTime(null, '');
  };

  const taskMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error('Authentication required. Please log in again.');

      const method = isEditMode && taskData.id ? 'put' : 'post';
      const url =
        isEditMode && taskData.id
          ? `/todos/update_task/${taskData.id}/`
          : '/todos/create_task/';

      let deadline: string | null = null;
      if (selectedDate) {
        const d = new Date(selectedDate);
        if (time24) {
          const [h, m] = time24.split(':').map(Number);
          d.setHours(h, m, 0, 0);
        } else {
          d.setHours(0, 0, 0, 0);
        }
        deadline = d.toISOString();
      }

      const payload = {
        title: taskData.title.trim(),
        description: taskData.description,
        deadline,
        is_important: Boolean(taskData.important),
        project: taskData.project ?? null,
        ...(effectiveUserId && { user: effectiveUserId }),
      };

      const response = await api({
        method,
        url,
        data: payload,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      closeModal();
      navigate('/dashboard');
    },
    onError: (err: unknown) => {
      const errorObj = err as {
        response?: { status?: number; data?: { detail?: string; message?: string; user?: string[] } };
        message?: string;
      };
      if (errorObj?.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_id');
        setApiError('Session expired. Please log in again.');
        return;
      }
      setApiError(
        errorObj?.response?.data?.detail ||
          errorObj?.response?.data?.message ||
          errorObj?.response?.data?.user?.[0] ||
          errorObj?.message ||
          'Failed to save task. Please try again.'
      );
    },
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskData.title.trim()) return;

    const validationErr = validateDeadline(selectedDate, time24);
    if (validationErr) {
      setDateError(validationErr);
      return;
    }

    if (!effectiveUserId) {
      setApiError('User ID is missing. Please log in again.');
      return;
    }

    setApiError(null);
    taskMutation.mutate();
    if (typeof parentHandleSubmit === 'function') {
      parentHandleSubmit();
    }
  };

  // Calendar grid days (Monday start)
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = startOfDay(new Date());

  const calendarCells: { date: Date; inCurrentMonth: boolean }[] = [];
  for (let i = startOffset - 1; i >= 0; i--) {
    calendarCells.push({
      date: new Date(year, month, -i),
      inCurrentMonth: false,
    });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push({
      date: new Date(year, month, day),
      inCurrentMonth: true,
    });
  }
  while (calendarCells.length % 7 !== 0) {
    const nextDay = calendarCells.length - (startOffset + daysInMonth) + 1;
    calendarCells.push({
      date: new Date(year, month + 1, nextDay),
      inCurrentMonth: false,
    });
  }

  const pickPreset = (daysFromToday: number) => {
    const target = startOfDay(new Date());
    target.setDate(target.getDate() + daysFromToday);
    setViewMonth(new Date(target.getFullYear(), target.getMonth(), 1));
    applyDateAndTime(target, time24);
  };

  const formatDatePill = () => {
    if (!selectedDate) return 'Due date';
    const d = startOfDay(selectedDate);
    const t = startOfDay(new Date());
    const tom = new Date(t);
    tom.setDate(tom.getDate() + 1);
    const label = isSameDay(d, t)
      ? 'Today'
      : isSameDay(d, tom)
      ? 'Tomorrow'
      : selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return time24 ? `${label} · ${to12Hour(time24)}` : label;
  };

  const selectedProject = projects.find((p) => p.id === taskData.project) || null;
  const activeError = errorMessage || dateError || apiError;
  const isFormValid = taskData.title.trim() !== '' && !dateError && !taskMutation.isPending;

  return (
    <div
      className="fixed inset-0 bg-black/35 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4 animate-fade-in"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white border border-slate-200/80 rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92dvh] flex flex-col overflow-hidden animate-in font-sans"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200/80 shrink-0 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-[#252b42]">
            {isEditMode ? 'Edit task' : 'New task'}
          </h2>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 min-h-0">
          {/* Composer Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <input
                type="text"
                value={taskData.title}
                onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
                placeholder="What needs to get done?"
                autoFocus
                className="w-full bg-transparent text-lg font-semibold text-[#252b42] placeholder:text-slate-400 focus:outline-none"
              />
              <textarea
                value={taskData.description}
                onChange={(e) =>
                  setTaskData({ ...taskData, description: e.target.value })
                }
                placeholder="Add notes or details (optional)"
                rows={2}
                className="w-full bg-transparent text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Action Pills Row */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {/* Date & Time Pill */}
              <div
                className={cn(
                  'inline-flex items-center rounded-xl border text-xs font-semibold transition-colors',
                  selectedDate
                    ? 'border-[#007AFF]/30 bg-[#007AFF]/10 text-[#007AFF]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#252b42]'
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowProjectMenu(false);
                    setShowCalendar((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5"
                >
                  <CalendarIcon size={14} />
                  <span>{formatDatePill()}</span>
                </button>
                {selectedDate && (
                  <button
                    type="button"
                    onClick={clearDeadline}
                    aria-label="Clear due date"
                    className="pr-2.5 pl-1 py-1.5 hover:text-[#0057B8]"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Important Pill */}
              <button
                type="button"
                onClick={() =>
                  setTaskData((prev) => ({ ...prev, important: !prev.important }))
                }
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                  taskData.important
                    ? 'border-amber-300 bg-amber-50 text-amber-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#252b42]'
                )}
              >
                <Star
                  size={14}
                  fill={taskData.important ? 'currentColor' : 'none'}
                />
                Important
              </button>

              {/* Custom Project Picker */}
              {projects.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowCalendar(false);
                    setShowProjectMenu((prev) => !prev);
                  }}
                  aria-expanded={showProjectMenu}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                    selectedProject
                      ? 'border-slate-300 bg-slate-50 text-[#252b42]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#252b42]'
                  )}
                >
                  {selectedProject ? (
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: selectedProject.color || '#007AFF' }}
                    />
                  ) : (
                    <Folder size={14} className="text-slate-400" />
                  )}
                  <span className="max-w-[140px] truncate">
                    {selectedProject ? selectedProject.name : 'Project'}
                  </span>
                  <ChevronDown
                    size={13}
                    className={cn(
                      'text-slate-400 transition-transform duration-150',
                      showProjectMenu && 'rotate-180'
                    )}
                  />
                </button>
              )}
            </div>

            {/* Inline Project Picker Panel */}
            {showProjectMenu && projects.length > 0 && (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-2 animate-in">
                <button
                  type="button"
                  onClick={() => {
                    setTaskData((prev) => ({ ...prev, project: null }));
                    setShowProjectMenu(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium text-slate-600 hover:bg-white flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Folder size={13} className="text-slate-400" />
                    No project
                  </span>
                  {!selectedProject && (
                    <Check size={13} className="text-[#007AFF]" />
                  )}
                </button>
                <div className="my-1 h-px bg-slate-200/70" />
                <div className="max-h-44 overflow-y-auto space-y-0.5">
                  {projects.map((proj) => {
                    const active = selectedProject?.id === proj.id;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => {
                          setTaskData((prev) => ({ ...prev, project: proj.id }));
                          setShowProjectMenu(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium text-[#252b42] hover:bg-white flex items-center justify-between gap-2 transition-colors"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: proj.color || '#007AFF' }}
                          />
                          <span className="truncate">{proj.name}</span>
                        </span>
                        {active && (
                          <Check size={13} className="text-[#007AFF] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Inline Error */}
            {activeError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{activeError}</span>
              </div>
            )}

            {/* Compact Date & Time Panel */}
            {showCalendar && (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-3 animate-in">
                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => pickPreset(0)}
                    className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-[#007AFF] hover:text-[#007AFF] transition-colors"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => pickPreset(1)}
                    className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-[#007AFF] hover:text-[#007AFF] transition-colors"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => pickPreset(7)}
                    className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-[#007AFF] hover:text-[#007AFF] transition-colors"
                  >
                    Next week
                  </button>
                </div>

                {/* Month Navigation */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-bold text-[#252b42]">
                    {viewMonth.toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Previous month"
                      onClick={() => setViewMonth(new Date(year, month - 1, 1))}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-[#252b42] transition-colors"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label="Next month"
                      onClick={() => setViewMonth(new Date(year, month + 1, 1))}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-[#252b42] transition-colors"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {WEEKDAYS.map((day) => (
                    <span
                      key={day}
                      className="text-[11px] font-semibold text-slate-400 py-1"
                    >
                      {day}
                    </span>
                  ))}
                  {calendarCells.map(({ date, inCurrentMonth }) => {
                    const isPast = startOfDay(date) < today;
                    const isToday = isSameDay(date, today);
                    const isSelected = selectedDate ? isSameDay(date, selectedDate) : false;

                    return (
                      <button
                        key={date.toISOString()}
                        type="button"
                        disabled={isPast}
                        onClick={() => applyDateAndTime(date, time24)}
                        className={cn(
                          'mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors',
                          isSelected
                            ? 'bg-[#007AFF] text-white font-semibold shadow-sm'
                            : isToday
                            ? 'border border-[#007AFF] text-[#007AFF] font-semibold hover:bg-[#007AFF]/10'
                            : inCurrentMonth
                            ? 'text-[#252b42] hover:bg-white'
                            : 'text-slate-300',
                          isPast && 'opacity-40 line-through cursor-not-allowed hover:bg-transparent'
                        )}
                      >
                        {date.getDate()}
                      </button>
                    );
                  })}
                </div>

                {/* Clean Time Picker */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-200/70">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <Clock size={14} className="text-slate-400" />
                    Time (optional)
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      aria-label="Task time"
                      value={time24}
                      onChange={(e) =>
                        applyDateAndTime(selectedDate || startOfDay(new Date()), e.target.value)
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#252b42] focus:border-[#007AFF] focus:outline-none focus:ring-4 focus:ring-[#007AFF]/10"
                    />
                    {time24 && (
                      <button
                        type="button"
                        onClick={() => applyDateAndTime(selectedDate, '')}
                        className="text-xs font-medium text-slate-400 hover:text-slate-600"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-50/70 border-t border-slate-200/80 shrink-0 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid}
              className="px-5 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] active:bg-[#0057B8] text-white text-sm font-semibold shadow-md shadow-blue-500/20 transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {taskMutation.isPending
                ? isEditMode
                  ? 'Saving...'
                  : 'Adding...'
                : isEditMode
                ? 'Save changes'
                : 'Add task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTaskModal;
