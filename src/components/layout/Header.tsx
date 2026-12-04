import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCrm } from '../../context/CrmContext';
import { Button } from '../ui/Button';
import { NotificationMenu } from './NotificationMenu';
import { formatPhone, getClientDisplayName } from '../../utils/formatters';
import {
  Search,
  Plus,
  ChevronDown,
  User,
  ShieldCheck,
  Briefcase,
  LogOut,
  X,
  ArrowRight,
} from 'lucide-react';

function getGreetingPrefix(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedDate(): string {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const PAGE_TITLES: Record<string, string> = {
  clients: 'Clients',
  'follow-ups': 'Follow-ups',
  meetings: 'Meetings & Site Visits',
  pipeline: 'Pipeline',
  deals: 'Deals',
  'lead-sources': 'Lead Sources',
  settings: 'Settings',
};

export const Header: React.FC = () => {
  const { user, profile, signOut } = useAuth();
  const {
    activePage,
    setActivePage,
    searchQuery,
    setSearchQuery,
    setIsAddClientModalOpen,
    filteredClients,
    setSelectedClientForModal,
  } = useCrm();

  const [formattedDate] = useState(getFormattedDate);
  const [greetingPrefix] = useState(getGreetingPrefix);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setSearchFocused(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (mobileSearchOpen && mobileSearchInputRef.current) {
      mobileSearchInputRef.current.focus();
    }
  }, [mobileSearchOpen]);

  const firstName = profile.brokerName.trim().split(/\s+/)[0] || 'Broker';
  const initials = getInitials(profile.brokerName);
  const isDashboard = activePage === 'dashboard';
  const showQuickResults =
    searchFocused && activePage !== 'clients' && searchQuery.trim().length > 0;

  const quickMatches = filteredClients.slice(0, 5);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setActivePage('clients');
      setSearchFocused(false);
      setMobileSearchOpen(false);
    }
  };

  return (
    <header className="bg-[var(--color-surface)] border-b border-[var(--color-rule)] sticky top-0 z-20">
      <div className="h-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Greeting + Date on Dashboard, concise Title elsewhere */}
        <div className="min-w-0 flex-1">
          {isDashboard ? (
            <div className="flex flex-col lg:flex-row lg:items-baseline lg:gap-2.5 min-w-0">
              <h1 className="font-display text-base sm:text-lg font-semibold text-[var(--color-ink)] tracking-tight truncate">
                <span className="sm:hidden">Hi, {firstName}</span>
                <span className="hidden sm:inline">
                  {greetingPrefix}, {firstName}
                </span>
              </h1>
              <span className="text-xs text-[var(--color-muted)] tabular-nums whitespace-nowrap">
                {formattedDate}
              </span>
            </div>
          ) : (
            <h1 className="font-display text-base sm:text-lg font-semibold text-[var(--color-ink)] tracking-tight truncate">
              {PAGE_TITLES[activePage] || 'Broker CRM'}
            </h1>
          )}
        </div>

        {/* Right: Search, Add Client, Notification, Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Desktop Search Input (lg+) */}
          <div className="relative hidden lg:block w-64 xl:w-72" ref={searchRef}>
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--color-muted)]">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search clients…"
              aria-label="Search clients"
              className="w-full h-9 text-xs rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface-subtle)] pl-8 pr-7 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] hover:bg-[var(--color-surface)] focus:bg-[var(--color-surface)] focus:outline-2 focus:outline-[var(--color-focus)] focus:outline-offset-1 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Quick Search Results Popover */}
            {showQuickResults && (
              <div className="absolute right-0 mt-1.5 w-80 bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] shadow-[var(--shadow-popover)] z-50 overflow-hidden">
                {quickMatches.length === 0 ? (
                  <div className="px-4 py-4 text-xs text-[var(--color-muted)] text-center">
                    No clients matching “{searchQuery}”
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--color-rule)]">
                    {quickMatches.map((client) => (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => {
                          setSelectedClientForModal(client);
                          setSearchFocused(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-[var(--color-surface-subtle)] flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[var(--color-ink)] truncate">
                            {getClientDisplayName(client)}
                          </p>
                          <p className="text-[11px] text-[var(--color-muted)] truncate">
                            {client.requirement || 'Requirement not set'}
                            {client.preferredLocations[0] ? ` · ${client.preferredLocations[0]}` : ''}
                          </p>
                        </div>
                        <span className="text-[11px] text-[var(--color-muted)] tabular-nums shrink-0">
                          {formatPhone(client.phone)}
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage('clients');
                        setSearchFocused(false);
                      }}
                      className="w-full px-3.5 py-2 bg-[var(--color-surface-subtle)] hover:bg-[var(--color-surface-muted)] text-xs font-medium text-[var(--color-accent)] flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>View all matching clients</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Compact Search Toggle (< lg) */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label={mobileSearchOpen ? 'Close client search' : 'Search clients'}
            aria-expanded={mobileSearchOpen}
            className="lg:hidden w-9 h-9 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] text-[var(--color-ink-2)] hover:bg-[var(--color-surface-subtle)] flex items-center justify-center touch-hit transition-colors"
          >
            {mobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          {/* Prominent Add Client Action */}
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsAddClientModalOpen(true)}
          >
            <span className="hidden sm:inline">Add Client</span>
            <span className="sm:hidden">Add</span>
          </Button>

          {/* Notifications */}
          <NotificationMenu />

          {/* Broker Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Broker profile menu"
              className="h-9 flex items-center gap-2 pl-1.5 pr-1.5 rounded-lg hover:bg-[var(--color-surface-subtle)] border border-transparent hover:border-[var(--color-rule)] transition-colors select-none touch-hit"
            >
              <div className="w-7 h-7 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] border border-[var(--color-accent-border)] font-semibold text-xs flex items-center justify-center shrink-0">
                {initials}
              </div>
              <span className="hidden xl:inline text-xs font-medium text-[var(--color-ink)] whitespace-nowrap max-w-[120px] truncate">
                {firstName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--color-muted)] hidden sm:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-1.5 w-64 bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] shadow-[var(--shadow-popover)] z-50 overflow-hidden">
                <div className="p-3.5 border-b border-[var(--color-rule)] bg-[var(--color-surface-subtle)]">
                  <p className="text-sm font-semibold text-[var(--color-ink)] truncate">
                    {profile.brokerName}
                  </p>
                  {profile.agencyName && (
                    <p className="text-xs text-[var(--color-ink-2)] truncate mt-0.5">
                      {profile.agencyName}
                    </p>
                  )}
                  <p className="text-xs text-[var(--color-muted)] truncate mt-0.5">
                    {user?.email}
                  </p>
                  {profile.reraNumber && (
                    <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[var(--color-success)] bg-[var(--color-success-soft)] px-2 py-0.5 rounded border border-[var(--color-success-border)]">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span className="tabular-nums">RERA: {profile.reraNumber}</span>
                    </div>
                  )}
                </div>

                <div className="p-1.5 text-xs space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage('settings');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-md text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] flex items-center gap-2 transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-[var(--color-muted)]" />
                    <span>Broker Profile & Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage('deals');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-md text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] flex items-center gap-2 transition-colors"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-[var(--color-muted)]" />
                    <span>Deals</span>
                  </button>
                </div>

                <div className="p-1.5 border-t border-[var(--color-rule)] bg-[var(--color-surface-subtle)]">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      void signOut();
                    }}
                    className="w-full text-left px-3 py-2 rounded-md text-xs font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Search Tray (< lg) */}
      {mobileSearchOpen && (
        <div className="lg:hidden px-4 pb-3 pt-1 border-t border-[var(--color-rule)] bg-[var(--color-surface)] space-y-2">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--color-muted)]">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              ref={mobileSearchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search clients by name, phone, location…"
              aria-label="Search clients"
              className="w-full h-10 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface-subtle)] pl-9 pr-8 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:bg-[var(--color-surface)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--color-muted)]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {searchQuery.trim().length > 0 && activePage !== 'clients' && (
            <div className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] divide-y divide-[var(--color-rule)] overflow-hidden">
              {quickMatches.length === 0 ? (
                <p className="px-3 py-2.5 text-xs text-[var(--color-muted)]">
                  No matching clients found.
                </p>
              ) : (
                <>
                  {quickMatches.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => {
                        setSelectedClientForModal(client);
                        setMobileSearchOpen(false);
                      }}
                      className="w-full px-3 py-2.5 text-left flex items-center justify-between gap-2 active:bg-[var(--color-surface-subtle)]"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--color-ink)] truncate">
                          {getClientDisplayName(client)}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)] truncate">
                          {client.requirement || 'Requirement not set'}
                        </p>
                      </div>
                      <span className="text-[11px] text-[var(--color-muted)] tabular-nums shrink-0">
                        {formatPhone(client.phone)}
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage('clients');
                      setMobileSearchOpen(false);
                    }}
                    className="w-full px-3 py-2 text-xs font-medium text-[var(--color-accent)] bg-[var(--color-surface-subtle)] flex items-center justify-center gap-1"
                  >
                    <span>Open in Clients</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
