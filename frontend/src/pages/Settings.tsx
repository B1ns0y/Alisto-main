import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  Keyboard,
  PanelLeft,
  Search,
  SlidersHorizontal,
  UserCircle,
  X,
} from 'lucide-react';
import AccountSettings from './AccountSettings';
import { Switch } from '@/components/ui/switch';
import {
  SidebarViewId,
  getDefaultTab,
  getShowTaskCounts,
  getSidebarCollapsed,
  getVisibleSidebarViews,
  setDefaultTab,
  setShowTaskCounts,
  setSidebarCollapsed,
  setVisibleSidebarViews,
} from '@/lib/preferences';
import { cn } from '@/lib/utils';

type SettingsSectionId = 'account' | 'general' | 'sidebar' | 'shortcuts';

const SECTIONS: {
  id: SettingsSectionId;
  label: string;
  keywords: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}[] = [
  { id: 'account', label: 'Account', keywords: 'profile photo username email password', icon: UserCircle },
  { id: 'general', label: 'General', keywords: 'start view default home sidebar collapsed', icon: SlidersHorizontal },
  { id: 'sidebar', label: 'Sidebar', keywords: 'views counts visible upcoming important completed', icon: PanelLeft },
  { id: 'shortcuts', label: 'Shortcuts', keywords: 'keyboard hotkeys keys quick add search', icon: Keyboard },
];

const SHORTCUTS = [
  { keys: ['N'], description: 'Open the New Task modal' },
  { keys: ['/'], description: 'Focus the task search bar' },
  { keys: ['S'], description: 'Open Settings' },
  { keys: ['1'], description: 'Switch to All Tasks' },
  { keys: ['2'], description: 'Switch to Today' },
  { keys: ['3'], description: 'Switch to Upcoming' },
  { keys: ['4'], description: 'Switch to Important' },
  { keys: ['5'], description: 'Switch to Completed' },
];

const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SettingsSectionId>('account');
  const [query, setQuery] = useState('');

  const [defaultView, setDefaultView] = useState<SidebarViewId>(() => getDefaultTab());
  const [startCollapsed, setStartCollapsed] = useState<boolean>(() => getSidebarCollapsed());
  const [showCounts, setShowCounts] = useState<boolean>(() => getShowTaskCounts());
  const [visibleViews, setVisibleViews] = useState<Record<SidebarViewId, boolean>>(() =>
    getVisibleSidebarViews()
  );

  const filteredSections = SECTIONS.filter((section) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      section.label.toLowerCase().includes(q) ||
      section.keywords.toLowerCase().includes(q)
    );
  });

  const handleDefaultViewChange = (value: SidebarViewId) => {
    setDefaultView(value);
    setDefaultTab(value);
  };

  const handleStartCollapsedChange = (checked: boolean) => {
    setStartCollapsed(checked);
    setSidebarCollapsed(checked);
  };

  const handleShowCountsChange = (checked: boolean) => {
    setShowCounts(checked);
    setShowTaskCounts(checked);
  };

  const handleToggleView = (view: SidebarViewId, checked: boolean) => {
    const next = { ...visibleViews, [view]: checked };
    setVisibleViews(next);
    setVisibleSidebarViews(next);
  };

  const activeMeta = SECTIONS.find((s) => s.id === activeSection) || SECTIONS[0];

  return (
    <div className="min-h-dvh bg-[#F6F9FC] py-3 sm:py-10 px-3 sm:px-6 font-sans">
      <div className="max-w-5xl mx-auto bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row md:min-h-[620px] animate-fade-in">
        {/* Left Settings Rail */}
        <aside className="w-full md:w-64 shrink-0 bg-slate-50/70 border-b md:border-b-0 md:border-r border-slate-200/80 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h1 className="text-lg font-extrabold tracking-tight text-[#252b42]">
              Settings
            </h1>
            <Link
              to="/dashboard"
              aria-label="Close settings"
              className="md:hidden rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <X size={18} />
            </Link>
          </div>

          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search settings..."
              aria-label="Search settings"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-[#252b42] placeholder:text-slate-400 focus:border-[#007AFF] focus:outline-none focus:ring-4 focus:ring-[#007AFF]/10 transition-colors"
            />
          </div>

          <nav className="flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0" aria-label="Settings sections">
            {filteredSections.map(({ id, label, icon: Icon }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]',
                    isActive
                      ? 'bg-[#007AFF]/10 text-[#007AFF] font-semibold'
                      : 'text-slate-600 font-medium hover:bg-slate-200/50 hover:text-[#252b42]'
                  )}
                >
                  <Icon size={17} className="shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
            {filteredSections.length === 0 && (
              <p className="px-3 py-2 text-xs text-slate-400">No matching sections.</p>
            )}
          </nav>

          <div className="hidden md:block mt-auto pt-3 border-t border-slate-200/70">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/50 hover:text-[#252b42] transition-colors"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>
          </div>
        </aside>

        {/* Right Content Pane */}
        <section className="flex-1 flex flex-col min-w-0">
          <header className="px-4 sm:px-8 py-4 sm:py-5 border-b border-slate-200/80 flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold tracking-tight text-[#252b42]">
              {activeMeta.label}
            </h2>
            <Link
              to="/dashboard"
              aria-label="Close settings"
              className="hidden md:inline-flex rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
            >
              <X size={20} />
            </Link>
          </header>

          <div className="flex-1 p-4 sm:p-8 overflow-y-auto">
            {activeSection === 'account' && <AccountSettings />}

            {activeSection === 'general' && (
              <div className="divide-y divide-slate-200/80">
                <div className="pb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#252b42]">
                      Default start view
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Choose which task view opens first on your dashboard.
                    </p>
                  </div>
                  <div className="relative inline-flex items-center w-full sm:w-auto">
                    <select
                      value={defaultView}
                      onChange={(e) =>
                        handleDefaultViewChange(e.target.value as SidebarViewId)
                      }
                      className="w-full sm:w-auto appearance-none cursor-pointer rounded-xl border border-slate-200 bg-white pl-3.5 pr-9 py-2 text-sm text-[#252b42] focus:border-[#007AFF] focus:outline-none focus:ring-4 focus:ring-[#007AFF]/10 transition-colors"
                    >
                      <option value="today">Today</option>
                      <option value="tasks">All Tasks</option>
                      <option value="upcoming">Upcoming</option>
                      <option value="important">Important</option>
                    </select>
                    <ChevronDown
                      size={15}
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 text-slate-400"
                    />
                  </div>
                </div>

                <div className="pt-6 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#252b42]">
                      Start with sidebar collapsed
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Keep the navigation rail compact for extra task space.
                    </p>
                  </div>
                  <Switch
                    checked={startCollapsed}
                    onCheckedChange={handleStartCollapsedChange}
                    aria-label="Start with sidebar collapsed"
                  />
                </div>
              </div>
            )}

            {activeSection === 'sidebar' && (
              <div className="divide-y divide-slate-200/80">
                <div className="pb-6 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#252b42]">
                      Show task counts
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Display item count badges next to sidebar views.
                    </p>
                  </div>
                  <Switch
                    checked={showCounts}
                    onCheckedChange={handleShowCountsChange}
                    aria-label="Show task counts"
                  />
                </div>

                <div className="pt-6 space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#252b42]">
                      Visible views
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      All Tasks and Today stay pinned. Toggle optional views below.
                    </p>
                  </div>

                  {(
                    [
                      { id: 'upcoming', label: 'Upcoming' },
                      { id: 'important', label: 'Important' },
                      { id: 'completed', label: 'Completed' },
                    ] as const
                  ).map((view) => (
                    <div
                      key={view.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3"
                    >
                      <span className="text-sm font-medium text-[#252b42]">
                        {view.label}
                      </span>
                      <Switch
                        checked={visibleViews[view.id]}
                        onCheckedChange={(checked) => handleToggleView(view.id, checked)}
                        aria-label={`Show ${view.label} view`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'shortcuts' && (
              <div>
                <p className="text-sm text-slate-500 mb-5">
                  Move faster on your dashboard with these keyboard shortcuts. They
                  pause automatically while typing in an input or modal.
                </p>
                <div className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200/80 overflow-hidden">
                  {SHORTCUTS.map(({ keys, description }) => (
                    <div
                      key={description}
                      className="flex items-center justify-between gap-4 px-4 py-3 bg-white"
                    >
                      <span className="text-sm text-[#252b42]">{description}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        {keys.map((key) => (
                          <kbd
                            key={key}
                            className="inline-flex items-center justify-center min-w-[26px] px-2 py-0.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-md shadow-sm"
                          >
                            {key}
                          </kbd>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;
