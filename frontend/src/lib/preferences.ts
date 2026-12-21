export type SidebarViewId = 'tasks' | 'today' | 'upcoming' | 'important' | 'completed';

const KEYS = {
  SHOW_COUNTS: 'alisto-show-counts',
  SIDEBAR_VIEWS: 'alisto-sidebar-views',
  DEFAULT_TAB: 'activeTab',
  SIDEBAR_COLLAPSED: 'sidebar-collapsed',
} as const;

export const DEFAULT_VISIBLE_VIEWS: Record<SidebarViewId, boolean> = {
  tasks: true,
  today: true,
  upcoming: true,
  important: true,
  completed: true,
};

export const getShowTaskCounts = (): boolean => {
  if (typeof window === 'undefined') return true;
  const raw = localStorage.getItem(KEYS.SHOW_COUNTS);
  return raw === null ? true : raw === 'true';
};

export const setShowTaskCounts = (val: boolean): void => {
  localStorage.setItem(KEYS.SHOW_COUNTS, String(val));
};

export const getVisibleSidebarViews = (): Record<SidebarViewId, boolean> => {
  if (typeof window === 'undefined') return { ...DEFAULT_VISIBLE_VIEWS };
  try {
    const raw = localStorage.getItem(KEYS.SIDEBAR_VIEWS);
    if (!raw) return { ...DEFAULT_VISIBLE_VIEWS };
    const parsed = JSON.parse(raw) as Partial<Record<SidebarViewId, boolean>>;
    return {
      ...DEFAULT_VISIBLE_VIEWS,
      ...parsed,
      tasks: true,
      today: true,
    };
  } catch {
    return { ...DEFAULT_VISIBLE_VIEWS };
  }
};

export const setVisibleSidebarViews = (views: Record<SidebarViewId, boolean>): void => {
  localStorage.setItem(
    KEYS.SIDEBAR_VIEWS,
    JSON.stringify({
      ...views,
      tasks: true,
      today: true,
    })
  );
};

export const getDefaultTab = (): SidebarViewId => {
  if (typeof window === 'undefined') return 'today';
  const raw = localStorage.getItem(KEYS.DEFAULT_TAB) as SidebarViewId | null;
  if (raw && raw in DEFAULT_VISIBLE_VIEWS) return raw;
  return 'today';
};

export const setDefaultTab = (tab: SidebarViewId): void => {
  localStorage.setItem(KEYS.DEFAULT_TAB, tab);
};

export const getSidebarCollapsed = (): boolean => {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(KEYS.SIDEBAR_COLLAPSED) === 'true';
};

export const setSidebarCollapsed = (val: boolean): void => {
  localStorage.setItem(KEYS.SIDEBAR_COLLAPSED, String(val));
};
