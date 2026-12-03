import React, { useState, useRef, useEffect } from 'react';
import { useCrm } from '../../context/CrmContext';
import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarDays,
  Kanban,
  IndianRupee,
  Share2,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  MoreHorizontal,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

type NavPage =
  | 'dashboard'
  | 'clients'
  | 'follow-ups'
  | 'meetings'
  | 'pipeline'
  | 'deals'
  | 'lead-sources'
  | 'settings';

const MORE_PAGES: NavPage[] = ['meetings', 'pipeline', 'deals', 'lead-sources', 'settings'];

export const Sidebar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    sidebarCollapsed,
    setSidebarCollapsed,
    todayFollowUps,
    overdueFollowUps,
    upcomingMeetings,
    clients,
    setMeetingsFilter,
    simulateMockLeadInflux,
    resetToMockData,
  } = useCrm();

  const isMoreRouteActive = MORE_PAGES.includes(activePage as NavPage);
  const [moreExpanded, setMoreExpanded] = useState(isMoreRouteActive);
  const [prevMoreActive, setPrevMoreActive] = useState(isMoreRouteActive);
  if (isMoreRouteActive !== prevMoreActive) {
    setPrevMoreActive(isMoreRouteActive);
    if (isMoreRouteActive) {
      setMoreExpanded(true);
    }
  }
  const [collapsedMoreOpen, setCollapsedMoreOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const collapsedMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (collapsedMoreRef.current && !collapsedMoreRef.current.contains(e.target as Node)) {
        setCollapsedMoreOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCollapsedMoreOpen(false);
        setConfirmReset(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const totalPendingFollowUps = todayFollowUps.length + overdueFollowUps.length;
  const activeUpcomingCount = upcomingMeetings.filter(
    (m) => m.status !== 'Completed' && m.status !== 'Cancelled'
  ).length;

  const primaryItems: {
    id: NavPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    urgent?: boolean;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users, badge: clients.length },
    {
      id: 'follow-ups',
      label: 'Follow-ups',
      icon: Clock,
      badge: totalPendingFollowUps > 0 ? totalPendingFollowUps : undefined,
      urgent: overdueFollowUps.length > 0,
    },
  ];

  const moreItems: {
    id: NavPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    {
      id: 'meetings',
      label: 'Meetings & Site Visits',
      icon: CalendarDays,
      badge: activeUpcomingCount > 0 ? activeUpcomingCount : undefined,
    },
    { id: 'pipeline', label: 'Pipeline', icon: Kanban },
    { id: 'deals', label: 'Deals & Revenue', icon: IndianRupee },
    { id: 'lead-sources', label: 'Lead Sources', icon: Share2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavigate = (page: NavPage) => {
    if (page === 'meetings') {
      setMeetingsFilter('all');
    }
    setActivePage(page);
    setCollapsedMoreOpen(false);
  };

  return (
    <aside
      aria-label="Primary navigation"
      className={`hidden md:flex flex-col bg-[var(--color-surface)] text-[var(--color-ink-2)] border-r border-[var(--color-rule)] transition-[width] duration-200 ease-out shrink-0 z-30 select-none ${
        sidebarCollapsed ? 'w-[72px]' : 'w-60'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-3.5 flex items-center justify-between border-b border-[var(--color-rule)]">
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-[var(--color-accent-ink)] shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[var(--color-ink)] tracking-tight truncate leading-tight">
                Prime Realty
              </p>
              <p className="text-[11px] text-[var(--color-muted)] truncate">
                Broker CRM
              </p>
            </div>
          </div>
        ) : (
          <div className="w-full flex justify-center">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-[var(--color-accent-ink)] shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
        )}

        {!sidebarCollapsed && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="p-1.5 rounded-md text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand trigger when collapsed */}
      {sidebarCollapsed && (
        <div className="pt-2.5 px-3 flex justify-center">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="p-1.5 rounded-md text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {primaryItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              title={sidebarCollapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors duration-150 relative ${
                isActive
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-semibold'
                  : 'text-[var(--color-ink-2)] font-medium hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
              } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-muted)]'
                }`}
              />

              {!sidebarCollapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}

              {!sidebarCollapsed && item.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 text-[11px] rounded-full shrink-0 tabular-nums font-medium ${
                    item.urgent
                      ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
                      : isActive
                      ? 'bg-[var(--color-surface)] text-[var(--color-accent)]'
                      : 'bg-[var(--color-surface-subtle)] text-[var(--color-muted)]'
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {sidebarCollapsed && item.urgent && (
                <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-[var(--color-danger)]" />
              )}
            </button>
          );
        })}

        {/* More Group */}
        <div className="pt-2 relative" ref={collapsedMoreRef}>
          <button
            type="button"
            onClick={() => {
              if (sidebarCollapsed) {
                setCollapsedMoreOpen((prev) => !prev);
              } else {
                setMoreExpanded((prev) => !prev);
              }
            }}
            aria-expanded={sidebarCollapsed ? collapsedMoreOpen : moreExpanded}
            title={sidebarCollapsed ? 'More sections' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors duration-150 ${
              isMoreRouteActive && (sidebarCollapsed || !moreExpanded)
                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-semibold'
                : 'text-[var(--color-ink-2)] font-medium hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
            } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
          >
            <MoreHorizontal
              className={`w-4 h-4 shrink-0 ${
                isMoreRouteActive && (sidebarCollapsed || !moreExpanded)
                  ? 'text-[var(--color-accent)]'
                  : 'text-[var(--color-muted)]'
              }`}
            />
            {!sidebarCollapsed && (
              <>
                <span className="flex-1 text-left">More</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[var(--color-muted)] transition-transform duration-150 ${
                    moreExpanded ? 'rotate-180' : ''
                  }`}
                />
              </>
            )}
          </button>

          {/* Expanded inline items (standard desktop sidebar) */}
          {!sidebarCollapsed && moreExpanded && (
            <div className="mt-1 ml-3 pl-2.5 border-l border-[var(--color-rule)] space-y-0.5">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] whitespace-nowrap transition-colors duration-150 ${
                      isActive
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-semibold'
                        : 'text-[var(--color-ink-2)] font-medium hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-muted)]'
                      }`}
                    />
                    <span className="truncate flex-1 text-left">{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-[var(--color-surface-subtle)] text-[var(--color-muted)] tabular-nums font-medium">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Floating menu when sidebar is collapsed */}
          {sidebarCollapsed && collapsedMoreOpen && (
            <div className="fixed left-[78px] mt-[-36px] w-56 bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] shadow-[var(--shadow-popover)] p-1.5 z-50 space-y-0.5">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                More
              </div>
              {moreItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-xs whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-semibold'
                        : 'text-[var(--color-ink-2)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="text-[11px] text-[var(--color-muted)] tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      {/* Quiet Demo Utility Controls */}
      <div className="p-2.5 border-t border-[var(--color-rule)] space-y-1">
        {!sidebarCollapsed ? (
          <>
            <button
              type="button"
              onClick={simulateMockLeadInflux}
              title="Simulate a new inbound inquiry from property portals"
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface-subtle)] hover:bg-[var(--color-surface-muted)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)] text-xs font-medium whitespace-nowrap transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
              <span>Simulate Lead</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] whitespace-nowrap transition-colors"
              >
                <RotateCcw className="w-3 h-3 shrink-0" />
                <span>Reset demo data</span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-md bg-[var(--color-danger-soft)] border border-[var(--color-danger-border)] text-xs">
                <button
                  type="button"
                  onClick={() => {
                    resetToMockData();
                    setConfirmReset(false);
                  }}
                  className="font-semibold text-[var(--color-danger)] hover:underline whitespace-nowrap"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-[var(--color-muted)] hover:text-[var(--color-ink)] whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={simulateMockLeadInflux}
            title="Simulate Inbound Lead"
            aria-label="Simulate Inbound Lead"
            className="w-full p-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface-subtle)] hover:bg-[var(--color-surface-muted)] text-[var(--color-accent)] flex justify-center transition-colors"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};
