import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCrm } from '../../context/CrmContext';
import type { ActivePage } from '../../context/CrmContext';
import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarDays,
  Kanban,
  Briefcase,
  Share2,
  Settings,
  X,
  Building2,
  MoreHorizontal,
  LogOut,
} from 'lucide-react';

const MORE_PAGES: ActivePage[] = ['meetings', 'pipeline', 'deals', 'lead-sources', 'settings'];

export const MobileNav: React.FC = () => {
  const { profile, signOut } = useAuth();
  const {
    activePage,
    setActivePage,
    mobileMenuOpen,
    setMobileMenuOpen,
    todayFollowUps,
    overdueFollowUps,
    upcomingMeetings,
    setMeetingsFilter,
  } = useCrm();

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
  const isMoreActive = MORE_PAGES.includes(activePage);

  const moreItems: {
    id: ActivePage;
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
    { id: 'deals', label: 'Deals', icon: Briefcase },
    { id: 'lead-sources', label: 'Lead Sources', icon: Share2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelectPage = (page: ActivePage) => {
    if (page === 'meetings') {
      setMeetingsFilter('all');
    }
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile More Sheet / Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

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
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[var(--color-ink)] leading-tight truncate">
                    {profile.agencyName || 'Broker CRM'}
                  </p>
                  <p className="text-[11px] text-[var(--color-muted)] truncate">
                    {profile.brokerName}
                  </p>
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

            <div className="p-3 border-t border-[var(--color-rule)]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signOut();
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-soft)]/50 text-[var(--color-danger)] text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--color-surface)] border-t border-[var(--color-rule)] px-2 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-4 h-14">
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            aria-current={activePage === 'dashboard' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activePage === 'dashboard'
                ? 'text-[var(--color-accent)] font-semibold'
                : 'text-[var(--color-muted)]'
            }`}
          >
            <LayoutDashboard className="w-[18px] h-[18px]" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('clients')}
            aria-current={activePage === 'clients' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activePage === 'clients'
                ? 'text-[var(--color-accent)] font-semibold'
                : 'text-[var(--color-muted)]'
            }`}
          >
            <Users className="w-[18px] h-[18px]" />
            <span>Clients</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('follow-ups')}
            aria-current={activePage === 'follow-ups' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activePage === 'follow-ups'
                ? 'text-[var(--color-accent)] font-semibold'
                : 'text-[var(--color-muted)]'
            }`}
          >
            <div className="relative">
              <Clock className="w-[18px] h-[18px]" />
              {totalPendingFollowUps > 0 && (
                <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-[var(--color-danger)] ring-2 ring-[var(--color-surface)]" />
              )}
            </div>
            <span>Follow-ups</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              isMoreActive || mobileMenuOpen
                ? 'text-[var(--color-accent)] font-semibold'
                : 'text-[var(--color-muted)]'
            }`}
          >
            <MoreHorizontal className="w-[18px] h-[18px]" />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
};
