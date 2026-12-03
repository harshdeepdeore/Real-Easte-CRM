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
  X,
  Building2,
  Sparkles,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const {
    activePage,
    setActivePage,
    mobileMenuOpen,
    setMobileMenuOpen,
    todayFollowUps,
    overdueFollowUps,
    upcomingMeetings,
    simulateMockLeadInflux,
  } = useCrm();

  const totalPendingFollowUps = todayFollowUps.length + overdueFollowUps.length;

  type NavPage = 'dashboard' | 'clients' | 'follow-ups' | 'meetings' | 'pipeline' | 'deals' | 'lead-sources' | 'settings';
  interface NavItem {
    id: NavPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users },
    {
      id: 'follow-ups',
      label: 'Follow-ups',
      icon: Clock,
      badge: totalPendingFollowUps > 0 ? totalPendingFollowUps : undefined,
    },
    {
      id: 'meetings',
      label: 'Meetings & Site Visits',
      icon: CalendarDays,
      badge: upcomingMeetings.length > 0 ? upcomingMeetings.length : undefined,
    },
    { id: 'pipeline', label: 'Leads Pipeline', icon: Kanban },
    { id: 'deals', label: 'Deals & Revenue', icon: IndianRupee },
    { id: 'lead-sources', label: 'Lead Sources', icon: Share2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer content */}
          <div className="relative w-72 max-w-[80vw] bg-slate-900 text-slate-300 flex flex-col h-full z-10 shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Real Estate CRM</h3>
                  <p className="text-[10px] text-indigo-400">Broker Edition</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePage(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-slate-400 group-hover:text-white" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-slate-800 text-slate-200 font-semibold">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  simulateMockLeadInflux();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-medium"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Simulate Inbound Lead</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around z-30 shadow-lg">
        <button
          type="button"
          onClick={() => setActivePage('dashboard')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg text-[10px] font-medium transition-colors ${
            activePage === 'dashboard' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Cockpit</span>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('clients')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg text-[10px] font-medium transition-colors ${
            activePage === 'clients' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Clients</span>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('follow-ups')}
          className={`relative flex flex-col items-center py-1 px-3 rounded-lg text-[10px] font-medium transition-colors ${
            activePage === 'follow-ups' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Follow-ups</span>
          {totalPendingFollowUps > 0 && (
            <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-rose-500" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActivePage('deals')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg text-[10px] font-medium transition-colors ${
            activePage === 'deals' ? 'text-indigo-600' : 'text-slate-500'
          }`}
        >
          <IndianRupee className="w-4 h-4" />
          <span>Deals</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center py-1 px-3 rounded-lg text-[10px] font-medium text-slate-500"
        >
          <div className="w-4 h-4 flex flex-col justify-center items-center gap-0.5">
            <span className="w-3.5 h-0.5 bg-slate-500 rounded-full" />
            <span className="w-3.5 h-0.5 bg-slate-500 rounded-full" />
            <span className="w-3.5 h-0.5 bg-slate-500 rounded-full" />
          </div>
          <span>More</span>
        </button>
      </div>
    </>
  );
};
