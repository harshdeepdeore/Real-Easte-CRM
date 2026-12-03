import React, { useState, useRef, useEffect } from 'react';
import { useCrm } from '../../context/CrmContext';
import { Button } from '../ui/Button';
import { NotificationMenu } from './NotificationMenu';
import {
  Search,
  Plus,
  Menu,
  ChevronDown,
  User,
  ShieldCheck,
  Building,
  CheckCircle,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activePage,
    setActivePage,
    searchQuery,
    setSearchQuery,
    setIsAddClientModalOpen,
    setMobileMenuOpen,
  } = useCrm();

  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    if (profileOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [profileOpen]);

  const pageMeta: Record<string, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Broker Cockpit & Overview',
      subtitle: 'Daily priorities, active follow-ups, and brokerage performance',
    },
    clients: {
      title: 'Clients & Enquiries Directory',
      subtitle: 'Manage buyers, investors, preferences, and contact records',
    },
    'follow-ups': {
      title: 'Scheduled Follow-ups',
      subtitle: 'Track today’s calls, pending touchpoints, and overdue tasks',
    },
    meetings: {
      title: 'Site Visits & Builder Meetings',
      subtitle: 'Property walkthroughs, appointments, and client confirmations',
    },
    pipeline: {
      title: 'Leads Pipeline Stages',
      subtitle: 'Kanban view of deals progressing from New Lead to Closed',
    },
    deals: {
      title: 'Deals & Brokerage Revenue',
      subtitle: 'Closed transactions, commission receivable ledger, and sales records',
    },
    'lead-sources': {
      title: 'Lead Source Analytics',
      subtitle: 'Acquisition channel breakdown, conversion rates, and portal ROI',
    },
    settings: {
      title: 'Broker CRM Settings',
      subtitle: 'RERA credentials, WhatsApp message presets, and regional preferences',
    },
  };

  const currentMeta = pageMeta[activePage] || {
    title: 'Real Estate CRM',
    subtitle: 'Independent Broker Edition',
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Left: Mobile hamburger & Page Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight leading-tight">
            {currentMeta.title}
          </h2>
          <p className="hidden sm:block text-xs text-slate-500 font-normal">
            {currentMeta.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Search, Add Client, Notification, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search bar */}
        <div className="relative hidden lg:block w-64 xl:w-72">
          <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activePage !== 'clients' && e.target.value.trim().length > 1) {
                setActivePage('clients');
              }
            }}
            placeholder="Search clients, locations, budgets..."
            className="w-full text-xs rounded-lg border border-slate-200/90 bg-slate-50/70 pl-8 pr-3 py-2 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-xs text-slate-400 hover:text-slate-600"
            >
              ×
            </button>
          )}
        </div>

        {/* Global Add Client Primary Button */}
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddClientModalOpen(true)}
          className="shadow-sm shadow-indigo-600/20 font-medium"
        >
          <span className="hidden sm:inline">Add Client</span>
          <span className="sm:hidden">Add</span>
        </Button>

        {/* Notification Popover */}
        <NotificationMenu />

        {/* Broker Profile Menu */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-lg hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200 select-none"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-semibold text-xs flex items-center justify-center shrink-0 ring-2 ring-indigo-100">
              AD
            </div>
            <div className="hidden xl:block text-left text-xs">
              <p className="font-semibold text-slate-800 leading-tight">Ajay Deshmukh</p>
              <p className="text-[11px] text-slate-400">Prime Realty</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                <p className="text-sm font-semibold text-slate-900">Ajay Deshmukh</p>
                <p className="text-xs text-slate-500">Managing Broker • Prime Realty Partners</p>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 w-fit">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>MahaRERA: A52100029384</span>
                </div>
              </div>

              <div className="p-2 text-xs space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setActivePage('settings');
                    setProfileOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 flex items-center gap-2 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Broker Profile & Agency</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePage('deals');
                    setProfileOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 flex items-center gap-2 transition-colors"
                >
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  <span>Brokerage Ledger</span>
                </button>
              </div>

              <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/50 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Version 1.0 (POC)</span>
                <span className="flex items-center gap-1 text-emerald-600 font-medium">
                  <CheckCircle className="w-3 h-3" /> Online
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
