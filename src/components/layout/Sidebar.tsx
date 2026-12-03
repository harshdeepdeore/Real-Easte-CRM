import React from 'react';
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
  Building2,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    sidebarCollapsed,
    setSidebarCollapsed,
    todayFollowUps,
    overdueFollowUps,
    upcomingMeetings,
    simulateMockLeadInflux,
    resetToMockData,
  } = useCrm();

  const totalPendingFollowUps = todayFollowUps.length + overdueFollowUps.length;

  type NavPage = 'dashboard' | 'clients' | 'follow-ups' | 'meetings' | 'pipeline' | 'deals' | 'lead-sources' | 'settings';
  interface NavItem {
    id: NavPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeColor?: string;
  }

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users },
    {
      id: 'follow-ups',
      label: 'Follow-ups',
      icon: Clock,
      badge: totalPendingFollowUps > 0 ? totalPendingFollowUps : undefined,
      badgeColor: overdueFollowUps.length > 0 ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white',
    },
    {
      id: 'meetings',
      label: 'Meetings & Site Visits',
      icon: CalendarDays,
      badge: upcomingMeetings.length > 0 ? upcomingMeetings.length : undefined,
      badgeColor: 'bg-indigo-100 text-indigo-700 font-semibold',
    },
    { id: 'pipeline', label: 'Leads Pipeline', icon: Kanban },
    { id: 'deals', label: 'Deals & Revenue', icon: IndianRupee },
    { id: 'lead-sources', label: 'Lead Sources', icon: Share2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col bg-slate-900 text-slate-300 border-r border-slate-800 transition-all duration-300 ease-in-out shrink-0 z-30 select-none ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm shadow-indigo-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-white tracking-tight truncate">
                Real Estate CRM
              </h1>
              <span className="text-[10px] text-indigo-400 font-medium tracking-wide uppercase">
                Broker Edition • POC
              </span>
            </div>
          </div>
        ) : (
          <div className="w-full flex justify-center">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ${
            sidebarCollapsed ? 'hidden' : 'block'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Collapsed expand toggle button */}
      {sidebarCollapsed && (
        <div className="pt-2 px-3 flex justify-center">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            title="Expand sidebar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              title={sidebarCollapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group relative ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              } ${sidebarCollapsed ? 'justify-center' : ''}`}
            >
              <Icon className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
              
              {!sidebarCollapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}

              {!sidebarCollapsed && item.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] rounded-full shrink-0 font-medium ${
                    item.badgeColor || 'bg-slate-700 text-slate-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {/* Floating pill badge when collapsed */}
              {sidebarCollapsed && item.badge !== undefined && (
                <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer with interactive demo actions */}
      <div className="p-3 border-t border-slate-800/80 space-y-2">
        {!sidebarCollapsed ? (
          <>
            <button
              type="button"
              onClick={simulateMockLeadInflux}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-indigo-300 hover:text-indigo-200 text-xs font-medium border border-slate-700/60 transition-colors"
              title="Simulates an inbound inquiry from MagicBricks or Meta Ads"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Simulate Inbound Lead</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset local demo data to initial Pune seed data?')) {
                  resetToMockData();
                }
              }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded text-[11px] text-slate-400 hover:text-slate-200 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Demo Data</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={simulateMockLeadInflux}
            title="Simulate Inbound Lead"
            className="w-full p-2 rounded-lg bg-slate-800 text-indigo-400 hover:text-indigo-300 flex justify-center"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};
