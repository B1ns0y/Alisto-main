import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  Calendar,
  Star,
  CheckSquare,
  Plus,
  ChevronDown,
  LogOut,
  Notebook,
  ChevronLeft,
  Settings,
  RefreshCw,
  Printer,
  FolderPlus,
  LayoutTemplate,
  X,
} from 'lucide-react';
import { IProject } from '@/interface/interfaces';
import { useToast } from '../../hooks/use-toast';
import { useUser } from '@/contexts/UserContext';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/middleware/api';
import AlistoWordmark from '@/components/AlistoWordmark';
import { cn } from '@/lib/utils';
import {
  SidebarViewId,
  getShowTaskCounts,
  getSidebarCollapsed,
  getVisibleSidebarViews,
  setSidebarCollapsed,
} from '@/lib/preferences';

import { DEFAULT_AVATAR_ID, getAvatarSrc } from '@/constants/avatars';

const DEFAULT_PROFILE_PICTURE = getAvatarSrc(DEFAULT_AVATAR_ID);

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setShowAddTaskModal: (show: boolean) => void;
  completedTasksCount: number;
  totalTasksCount: number;
  uncompletedTasksCount: number;
  upcomingTasksCount: number;
  importantTasksCount: number;
  todayTasksCount: number;
  userData: { username: string; profilePicture: string };
  projects: IProject[];
  onOpenNewProject: () => void;
  onOpenTemplates: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  setShowAddTaskModal,
  completedTasksCount,
  totalTasksCount,
  uncompletedTasksCount,
  upcomingTasksCount,
  importantTasksCount,
  todayTasksCount,
  userData,
  projects,
  onOpenNewProject,
  onOpenTemplates,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const projectMenuRef = React.useRef<HTMLDivElement>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState('Just now');
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState<boolean>(() => getSidebarCollapsed());
  const [showCounts] = useState<boolean>(() => getShowTaskCounts());
  const [visibleViews] = useState<Record<SidebarViewId, boolean>>(() =>
    getVisibleSidebarViews()
  );
  const { username, setUsername, setAvatar, profilePicture, setProfilePicture } = useUser();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      toast({
        title: "Authentication Error",
        description: "You are not logged in. Please log in to access your settings.",
        variant: "destructive",
      });
      return;
    }

    api
      .get(`/users/user/`)
      .then((response) => response.data)
      .then((data) => {
        if (data?.id) localStorage.setItem("user_id", data.id);
        if (data?.username) setUsername(data.username);
        const nextAvatar = data?.avatar || DEFAULT_AVATAR_ID;
        setAvatar(nextAvatar);
        setProfilePicture(getAvatarSrc(nextAvatar));
      })
      .catch((error) => {
        console.error("Error fetching user settings:", error);
      });
  }, [setUsername, setAvatar, setProfilePicture, toast]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (projectMenuRef.current && !projectMenuRef.current.contains(event.target as Node)) {
        setProjectMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setSidebarCollapsed(collapsed);
  }, [collapsed]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile?.();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const handleLogout = (): void => {
    onCloseMobile?.();
    localStorage.removeItem('user_data');
    logout();
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ['todos'] });
      setLastSynced('Just now');
      toast({
        title: 'Synced',
        description: 'Your tasks are up to date.',
      });
    } finally {
      setTimeout(() => setIsSyncing(false), 350);
    }
  };

  const handlePrint = () => {
    setDropdownOpen(false);
    window.print();
  };

  const allNavItems: {
    id: SidebarViewId;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    count: number;
  }[] = [
    { id: 'tasks', label: 'All Tasks', icon: Notebook, count: uncompletedTasksCount },
    { id: 'today', label: 'Today', icon: LayoutDashboard, count: todayTasksCount },
    { id: 'upcoming', label: 'Upcoming', icon: Calendar, count: upcomingTasksCount },
    { id: 'important', label: 'Important', icon: Star, count: importantTasksCount },
    { id: 'completed', label: 'Completed', icon: CheckSquare, count: completedTasksCount },
  ];

  const navItems = allNavItems.filter((item) => visibleViews[item.id] !== false);

  const displayName = username || userData.username || localStorage.getItem('user_name') || 'User';
  const avatarSrc = userData.profilePicture || profilePicture || DEFAULT_PROFILE_PICTURE;
  const completionPct =
    totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const renderSidebarContent = (isMobileDrawer: boolean) => {
    const isCollapsed = isMobileDrawer ? false : collapsed;
    const closeIfMobile = () => {
      if (isMobileDrawer) onCloseMobile?.();
    };

    return (
      <>
        {/* Brand & Collapse / Close */}
        <div className="h-[72px] px-3 border-b border-slate-200/70 flex items-center shrink-0 overflow-hidden">
          <Link
            to="/"
            onClick={closeIfMobile}
            tabIndex={isCollapsed ? -1 : undefined}
            aria-hidden={isCollapsed}
            className={cn(
              'rounded-md overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]',
              isCollapsed
                ? 'max-w-0 opacity-0 ml-0 mr-0 pointer-events-none'
                : 'max-w-[160px] opacity-100 ml-1.5 mr-auto'
            )}
          >
            <AlistoWordmark className="text-2xl tracking-tight" />
          </Link>
          {isMobileDrawer ? (
            <button
              type="button"
              className="ml-auto rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="w-12 h-9 shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
              onClick={() => {
                setProjectMenuOpen(false);
                setDropdownOpen(false);
                setCollapsed((prev) => !prev);
              }}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronLeft
                size={18}
                className={cn('transition-transform duration-200', isCollapsed && 'rotate-180')}
              />
            </button>
          )}
        </div>

        {/* User Profile & Todoist-inspired Grouped Popover */}
        <div className="p-3 border-b border-slate-200/70 shrink-0">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-label="User menu"
              aria-expanded={dropdownOpen}
              className="w-full flex items-center rounded-xl p-1.5 hover:bg-slate-100 transition-colors overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
            >
              <div className="w-9 h-9 shrink-0 rounded-full bg-slate-100 ring-2 ring-white shadow-sm overflow-hidden">
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_PROFILE_PICTURE;
                  }}
                />
              </div>

              <span
                aria-hidden={isCollapsed}
                className={cn(
                  'ml-2.5 flex-1 flex items-center justify-between gap-2 min-w-0 whitespace-nowrap transition-opacity duration-150',
                  isCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100 delay-75'
                )}
              >
                <span className="min-w-0 text-left block">
                  <span className="block text-sm font-semibold text-[#252b42] truncate">
                    {displayName}
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    {completedTasksCount}/{totalTasksCount} tasks done
                  </span>
                </span>
                <ChevronDown
                  size={15}
                  className={cn(
                    'shrink-0 text-slate-400 transition-transform duration-200',
                    dropdownOpen && 'rotate-180'
                  )}
                />
              </span>
            </button>

            {dropdownOpen && (
              <div
                className={cn(
                  'absolute top-full mt-2 bg-white shadow-xl rounded-2xl z-40 border border-slate-200/80 overflow-hidden animate-in',
                  isMobileDrawer
                    ? 'left-0 right-0 w-auto'
                    : isCollapsed
                    ? 'left-0 w-64'
                    : 'left-0 right-0 w-auto min-w-[228px]'
                )}
              >
                {/* Summary Header */}
                <div className="p-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 shrink-0">
                      <img
                        src={avatarSrc}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_PROFILE_PICTURE;
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#252b42] truncate">
                        {displayName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {completedTasksCount}/{totalTasksCount} tasks · {completionPct}%
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#28C858] transition-[width] duration-300"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>

                {/* Group 1: Settings */}
                <div className="p-1.5 border-b border-slate-100">
                  <Link
                    to="/settings"
                    onClick={() => {
                      setDropdownOpen(false);
                      closeIfMobile();
                    }}
                    className="w-full px-2.5 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Settings size={15} className="text-slate-500" />
                      Settings
                    </span>
                    <kbd className="text-[10px] font-semibold text-slate-400 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                      S
                    </kbd>
                  </Link>
                </div>

                {/* Group 2: Sync & Print */}
                <div className="p-1.5 border-b border-slate-100">
                  <button
                    type="button"
                    onClick={handleSync}
                    className="w-full px-2.5 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <RefreshCw
                        size={15}
                        className={cn('text-slate-500', isSyncing && 'animate-spin')}
                      />
                      Sync tasks
                    </span>
                    <span className="text-[11px] text-slate-400">{lastSynced}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="w-full px-2.5 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Printer size={15} className="text-slate-500" />
                      Print list
                    </span>
                    <kbd className="text-[10px] font-semibold text-slate-400 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                      Ctrl P
                    </kbd>
                  </button>
                </div>

                {/* Group 3: Log out */}
                <div className="p-1.5 border-b border-slate-100">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full px-2.5 py-2 rounded-lg text-sm text-slate-700 hover:text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
                  >
                    <LogOut size={15} />
                    Log out
                  </button>
                </div>

                {/* Footer Links */}
                <div className="px-3.5 py-2 bg-slate-50/70 flex items-center gap-2 text-[11px] text-slate-400">
                  <Link
                    to="/terms"
                    onClick={() => {
                      setDropdownOpen(false);
                      closeIfMobile();
                    }}
                    className="hover:text-[#007AFF] transition-colors"
                  >
                    Terms
                  </Link>
                  <span>·</span>
                  <Link
                    to="/privacy"
                    onClick={() => {
                      setDropdownOpen(false);
                      closeIfMobile();
                    }}
                    className="hover:text-[#007AFF] transition-colors"
                  >
                    Privacy
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Add Task Button */}
        <div className="px-3 py-3.5 shrink-0">
          <button
            type="button"
            className="w-full h-10 bg-[#007AFF] hover:bg-[#0066D6] active:bg-[#0057B8] text-white font-semibold pl-[15px] pr-3 rounded-xl shadow-md shadow-blue-500/20 flex items-center overflow-hidden transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
            onClick={() => {
              closeIfMobile();
              setShowAddTaskModal(true);
            }}
            title={isCollapsed ? "Add Task (N)" : undefined}
          >
            <Plus size={18} className="shrink-0 transition-transform duration-200 group-hover:rotate-90" />
            <span
              className={cn(
                'ml-3 text-sm whitespace-nowrap transition-opacity duration-150',
                isCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100 delay-75'
              )}
            >
              Add Task
            </span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-1" aria-label="Task views">
          <ul className="space-y-1">
            {navItems.map(({ id, label, icon: Icon, count }) => {
              const isActive = activeTab === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      closeIfMobile();
                    }}
                    title={isCollapsed ? label : undefined}
                    className={cn(
                      'w-full h-10 flex items-center pl-[15px] pr-3 rounded-xl text-sm overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]',
                      isActive
                        ? 'bg-[#007AFF]/10 text-[#007AFF] font-semibold'
                        : 'text-slate-600 font-medium hover:bg-slate-100 hover:text-[#252b42]'
                    )}
                  >
                    <Icon size={18} className="shrink-0" />
                    <span
                      className={cn(
                        'ml-3 flex-1 flex items-center min-w-0 whitespace-nowrap transition-opacity duration-150',
                        isCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100 delay-75'
                      )}
                    >
                      <span className="truncate">{label}</span>
                      {showCounts && (
                        <span
                          className={cn(
                            'ml-auto text-xs font-semibold px-2 py-0.5 rounded-full min-w-[24px] text-center',
                            isActive
                              ? 'bg-[#007AFF]/15 text-[#007AFF]'
                              : 'bg-slate-100 text-slate-500'
                          )}
                        >
                          {count}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Projects Section */}
          <div
            aria-hidden={isCollapsed}
            className={cn(
              'grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out',
              isCollapsed
                ? 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
                : 'grid-rows-[1fr] opacity-100 mt-6'
            )}
          >
            <div className={cn('min-w-0', isCollapsed ? 'overflow-hidden' : 'overflow-visible')}>
              <div className="pt-4 border-t border-slate-200/70">
              <div className="flex items-center justify-between px-2 mb-1.5" ref={projectMenuRef}>
                <button
                  type="button"
                  onClick={() => setProjectsExpanded((prev) => !prev)}
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-[#252b42] transition-colors"
                >
                  <ChevronDown
                    size={13}
                    className={cn(
                      'transition-transform duration-200',
                      !projectsExpanded && '-rotate-90'
                    )}
                  />
                  Projects
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProjectMenuOpen((prev) => !prev)}
                    aria-label="Add project or browse templates"
                    className="rounded-lg p-1 text-slate-400 hover:text-[#007AFF] hover:bg-slate-100 transition-colors"
                  >
                    <Plus size={15} />
                  </button>

                  {projectMenuOpen && (
                    <div className="absolute right-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-lg border border-slate-200/80 py-1.5 z-40 animate-in">
                      <button
                        type="button"
                        onClick={() => {
                          setProjectMenuOpen(false);
                          closeIfMobile();
                          onOpenNewProject();
                        }}
                        className="w-full px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                      >
                        <FolderPlus size={15} className="text-[#007AFF]" />
                        New Project
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProjectMenuOpen(false);
                          closeIfMobile();
                          onOpenTemplates();
                        }}
                        className="w-full px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                      >
                        <LayoutTemplate size={15} className="text-slate-500" />
                        Starter Templates
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {projectsExpanded && (
                <ul className="space-y-1">
                  {projects.map((proj) => {
                    const tabId = `project:${proj.id}`;
                    const isActive = activeTab === tabId;
                    return (
                      <li key={proj.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab(tabId);
                            closeIfMobile();
                          }}
                          className={cn(
                            'w-full flex items-center px-3 py-2 rounded-xl text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]',
                            isActive
                              ? 'bg-[#007AFF]/10 text-[#007AFF] font-semibold'
                              : 'text-slate-600 font-medium hover:bg-slate-100 hover:text-[#252b42]'
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rounded-full mr-3 shrink-0"
                            style={{ backgroundColor: proj.color || '#007AFF' }}
                          />
                          <span className="truncate">{proj.name}</span>
                          {showCounts && (
                            <span
                              className={cn(
                                'ml-auto text-xs font-semibold px-2 py-0.5 rounded-full min-w-[24px] text-center',
                                isActive
                                  ? 'bg-[#007AFF]/15 text-[#007AFF]'
                                  : 'bg-slate-100 text-slate-500'
                              )}
                            >
                              {proj.task_count}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}

                  {projects.length === 0 && (
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          closeIfMobile();
                          onOpenNewProject();
                        }}
                        className="w-full px-3 py-2 text-xs text-slate-400 hover:text-[#007AFF] text-left rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        + Create your first project
                      </button>
                    </li>
                  )}
                </ul>
              )}
              </div>
            </div>
          </div>
        </nav>

        {/* Bottom Settings Link */}
        <div className="px-3 py-3 border-t border-slate-200/70 shrink-0">
          <Link
            to="/settings"
            onClick={closeIfMobile}
            title={isCollapsed ? "Settings (S)" : undefined}
            className="w-full h-10 flex items-center pl-[15px] pr-3 text-sm font-medium text-slate-600 hover:text-[#252b42] hover:bg-slate-100 rounded-xl overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
          >
            <Settings size={18} className="shrink-0" />
            <span
              className={cn(
                'ml-3 whitespace-nowrap transition-opacity duration-150',
                isCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100 delay-75'
              )}
            >
              Settings
            </span>
          </Link>
        </div>
      </>
    );
  };

  return (
    <>
      {/* Desktop rail */}
      <aside
        className={cn(
          collapsed ? 'w-[72px]' : 'w-64',
          'hidden md:flex shrink-0 bg-white border-r border-slate-200/80 flex-col h-full transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] select-none'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile off-canvas drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden animate-fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-y-0 left-0 z-50 w-[min(20rem,85vw)] bg-white border-r border-slate-200/80 shadow-2xl flex flex-col h-dvh md:hidden select-none"
          >
            {renderSidebarContent(true)}
          </aside>
        </>
      )}
    </>
  );
};

export default Sidebar;
