import React from 'react';
import { Columns3, List, Menu, Pencil, Search, Trash2, X } from 'lucide-react';
import { IProject } from '@/interface/interfaces';
import { cn } from '@/lib/utils';

interface DashboardHeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeTab: string;
  activeProject?: IProject | null;
  onChangeProjectLayout?: (layout: 'list' | 'board') => void;
  onEditProject?: (project: IProject) => void;
  onDeleteProject?: (project: IProject) => void;
  onOpenMobileMenu?: () => void;
  completedCount?: number;
  onClearCompleted?: () => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  searchQuery,
  setSearchQuery,
  activeTab,
  activeProject,
  onChangeProjectLayout,
  onEditProject,
  onDeleteProject,
  onOpenMobileMenu,
  completedCount,
  onClearCompleted,
}) => {
  const getHeaderTitle = () => {
    if (activeProject) return activeProject.name;
    switch (activeTab) {
      case 'today':
        return "Today's Tasks";
      case 'upcoming':
        return 'Upcoming Tasks';
      case 'important':
        return 'Important Tasks';
      case 'completed':
        return 'Completed Tasks';
      default:
        return 'All Tasks';
    }
  };

  const getHeaderSubtitle = () => {
    if (activeProject) {
      return activeProject.description || 'Organize tasks inside this project.';
    }
    switch (activeTab) {
      case 'today':
        return new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        });
      case 'upcoming':
        return 'Plan ahead with scheduled deadlines.';
      case 'important':
        return 'Your highest-priority items in one place.';
      case 'completed':
        return 'Everything you have already wrapped up.';
      default:
        return 'All your active to-dos across every view.';
    }
  };

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 animate-fade-in">
      <div className="max-w-4xl mx-auto w-full flex flex-wrap items-center justify-between gap-3 sm:gap-4">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="md:hidden -ml-1.5 p-2 rounded-xl text-slate-600 hover:text-[#252b42] hover:bg-slate-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
          >
            <Menu size={20} />
          </button>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            {activeProject && (
              <span
                aria-hidden="true"
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: activeProject.color || '#007AFF' }}
              />
            )}
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#252b42] truncate">
              {getHeaderTitle()}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 truncate">
            {getHeaderSubtitle()}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
        {activeProject && (
          <div className="flex items-center gap-1.5">
            {onChangeProjectLayout && (
              <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => onChangeProjectLayout('list')}
                  aria-label="List view"
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                    activeProject.layout === 'list'
                      ? 'bg-white text-[#252b42] shadow-sm'
                      : 'text-slate-500 hover:text-[#252b42]'
                  )}
                >
                  <List size={14} />
                  List
                </button>
                <button
                  type="button"
                  onClick={() => onChangeProjectLayout('board')}
                  aria-label="Board view"
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                    activeProject.layout === 'board'
                      ? 'bg-white text-[#252b42] shadow-sm'
                      : 'text-slate-500 hover:text-[#252b42]'
                  )}
                >
                  <Columns3 size={14} />
                  Board
                </button>
              </div>
            )}
            {onEditProject && (
              <button
                type="button"
                onClick={() => onEditProject(activeProject)}
                aria-label="Edit project"
                className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-[#252b42] transition-colors"
              >
                <Pencil size={15} />
              </button>
            )}
            {onDeleteProject && (
              <button
                type="button"
                onClick={() => onDeleteProject(activeProject)}
                aria-label="Delete project"
                className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        )}

        {!activeProject && activeTab === 'completed' && (completedCount ?? 0) > 0 && onClearCompleted && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-xs font-semibold text-slate-600 hover:text-red-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <Trash2 size={14} aria-hidden="true" />
            Clear completed
          </button>
        )}

        <div className="relative flex-1 min-w-[160px] sm:w-64 sm:flex-none">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search size={16} className="text-slate-400" aria-hidden="true" />
          </div>
          <input
            id="dashboard-search-input"
            type="text"
            placeholder="Search tasks..."
            aria-label="Search tasks"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-9 py-2 text-sm text-[#252b42] placeholder:text-slate-400 focus:bg-white focus:border-[#007AFF] focus:outline-none focus:ring-4 focus:ring-[#007AFF]/10 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
