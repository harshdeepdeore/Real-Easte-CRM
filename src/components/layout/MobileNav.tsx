import React, { useState, useEffect } from 'react';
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
  X,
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

export const MobileNav: React.FC = () => {
  const {
    activePage,
    setActivePage,
    mobileMenuOpen,
    setMobileMenuOpen,
    todayFollowUps,
    overdueFollowUps,
    upcomingMeetings,
    setMeetingsFilter,
    simulateMockLeadInflux,
    resetToMockData,
  } = useCrm();

  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileMenuOpen, setMobileMenuOpen]);

  const totalPendingFollowUps = todayFollowUps.length + overdueFollowUps.length;
  const activeUpcomingCount = upcomingMeetings.filter(
    (m) => m.status !== 'Completed' && m.status !== 'Cancelled'
  ).length;
  const isMoreActive = MORE_PAGES.includes(activePage as NavPage);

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

  const handleSelectPage = (page: NavPage) => {
    if (page === 'meetings') {
      setMeetingsFilter('all');
    }
    setActivePage(page);
    setMobileMenuOpen(false);
    setConfirmReset(false);
  };

  return (
    <>
      {/* Mobile More Sheet / Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Clean Light Drawer Panel */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label="More navigation"
            className="relative w-80 max-w-[88vw] bg-[var(--color-surface)] text-[var(--color-ink)] flex flex-col h-full z-10 border-l border-[var(--color-rule)] shadow-[var(--shadow-popover)]"
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--color-rule)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-[var(--color-accent-ink)]">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[var(--color-ink)] leading-tight">
                    Prime Realty
                  </p>
                  <p className="text-[11px] text-[var(--color-muted)]">More Tools</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] touch-hit"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Workspace Modules
              </p>

              {moreItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPage(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-semibold'
                        : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-muted)]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-[var(--color-surface-subtle)] text-[var(--color-muted)] tabular-nums font-medium">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-[var(--color-rule)] space-y-2">
              <button
                type="button"
                onClick={() => {
                  simulateMockLeadInflux();
                  setMobileMenuOpen(false);
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface-subtle)] hover:bg-[var(--color-surface-muted)] text-[var(--color-ink)] text-xs font-medium whitespace-nowrap transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                <span>Simulate Inbound Lead</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full min-h-[40px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset demo data</span>
                </button>
              ) : (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--color-danger-soft)] border border-[var(--color-danger-border)] text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      resetToMockData();
                      setConfirmReset(false);
                      setMobileMenuOpen(false);
                    }}
                    className="font-semibold text-[var(--color-danger)] whitespace-nowrap"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[var(--color-muted)] whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar — 4 primary items */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 bg-[var(--color-surface)] border-t border-[var(--color-rule)] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-4 gap-1 z-30"
      >
        <button
          type="button"
          onClick={() => setActivePage('dashboard')}
          aria-current={activePage === 'dashboard' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center min-h-[48px] py-1 px-1 rounded-lg text-xs whitespace-nowrap transition-colors ${
            activePage === 'dashboard'
              ? 'text-[var(--color-accent)] font-semibold'
              : 'text-[var(--color-muted)] font-medium'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 mb-0.5 shrink-0" />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('clients')}
          aria-current={activePage === 'clients' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center min-h-[48px] py-1 px-1 rounded-lg text-xs whitespace-nowrap transition-colors ${
            activePage === 'clients'
              ? 'text-[var(--color-accent)] font-semibold'
              : 'text-[var(--color-muted)] font-medium'
          }`}
        >
          <Users className="w-4 h-4 mb-0.5 shrink-0" />
          <span>Clients</span>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('follow-ups')}
          aria-current={activePage === 'follow-ups' ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center min-h-[48px] py-1 px-1 rounded-lg text-xs whitespace-nowrap transition-colors ${
            activePage === 'follow-ups'
              ? 'text-[var(--color-accent)] font-semibold'
              : 'text-[var(--color-muted)] font-medium'
          }`}
        >
          <Clock className="w-4 h-4 mb-0.5 shrink-0" />
          <span>Follow-ups</span>
          {totalPendingFollowUps > 0 && (
            <span
              className={`absolute top-1.5 right-[22%] w-2 h-2 rounded-full ${
                overdueFollowUps.length > 0 ? 'bg-[var(--color-danger)]' : 'bg-[var(--color-warn)]'
              }`}
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-expanded={mobileMenuOpen}
          className={`flex flex-col items-center justify-center min-h-[48px] py-1 px-1 rounded-lg text-xs whitespace-nowrap transition-colors ${
            isMoreActive || mobileMenuOpen
              ? 'text-[var(--color-accent)] font-semibold'
              : 'text-[var(--color-muted)] font-medium'
          }`}
        >
          <MoreHorizontal className="w-4 h-4 mb-0.5 shrink-0" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
};
