import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { AlertCircle, Clock, CalendarDays, ArrowRight } from 'lucide-react';
import type { InterestLevel } from '../../types/crm';

export const SummaryCards: React.FC = () => {
  const {
    summaryCounts,
    overdueFollowUps,
    todayFollowUps,
    todayMeetings,
    setActivePage,
    setFollowUpFilterTab,
    setMeetingsFilter,
    setClientInterestFilter,
    setClientPipelineFilter,
  } = useCrm();

  const activeTodayVisits = todayMeetings.filter((m) => m.status !== 'Completed').length;

  const openClientsWithInterest = (interest: 'All' | InterestLevel) => {
    setClientPipelineFilter('All');
    setClientInterestFilter(interest);
    setActivePage('clients');
  };

  const leadBreakdown = [
    {
      id: 'total-clients',
      label: 'Total clients',
      count: summaryCounts.total,
      dotClass: 'bg-[var(--color-accent)]',
      onClick: () => openClientsWithInterest('All'),
    },
    {
      id: 'hot-leads',
      label: 'Hot leads',
      count: summaryCounts.hot,
      dotClass: 'bg-[var(--color-danger)]',
      onClick: () => openClientsWithInterest('Hot'),
    },
    {
      id: 'warm-leads',
      label: 'Warm leads',
      count: summaryCounts.warm,
      dotClass: 'bg-[var(--color-warn)]',
      onClick: () => openClientsWithInterest('Warm'),
    },
    {
      id: 'cold-leads',
      label: 'Cold leads',
      count: summaryCounts.cold,
      dotClass: 'bg-[var(--color-muted)]',
      onClick: () => openClientsWithInterest('Cold'),
    },
  ];

  const indicators = [
    {
      id: 'overdue',
      label: 'Overdue follow-ups',
      count: overdueFollowUps.length,
      icon: AlertCircle,
      actionLabel: overdueFollowUps.length > 0 ? 'Review now' : 'All clear',
      isUrgent: overdueFollowUps.length > 0,
      onClick: () => {
        setFollowUpFilterTab('overdue');
        setActivePage('follow-ups');
      },
    },
    {
      id: 'today-followups',
      label: 'Follow-ups due today',
      count: todayFollowUps.length,
      icon: Clock,
      actionLabel: 'Open list',
      isUrgent: false,
      onClick: () => {
        setFollowUpFilterTab('today');
        setActivePage('follow-ups');
      },
    },
    {
      id: 'today-visits',
      label: 'Today’s site visits',
      count: activeTodayVisits,
      icon: CalendarDays,
      actionLabel: 'View visits',
      isUrgent: false,
      onClick: () => {
        setMeetingsFilter('today');
        setActivePage('meetings');
      },
    },
  ];

  return (
    <div className="space-y-3.5">
      {/* 1. Client Pool Breakdown Strip (Total, Hot, Warm, Cold) */}
      <div className="bg-[var(--color-rule)] rounded-lg border border-[var(--color-rule)] grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden">
        {leadBreakdown.map((metric) => (
          <button
            key={metric.id}
            type="button"
            onClick={metric.onClick}
            className="bg-[var(--color-surface)] text-left px-4 py-3 hover:bg-[var(--color-surface-subtle)]/60 transition-colors flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs text-[var(--color-muted)] flex items-center gap-1.5 truncate">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${metric.dotClass}`} />
                <span className="truncate">{metric.label}</span>
              </p>
              <p className="font-display text-xl font-bold text-[var(--color-ink)] tabular-nums tracking-tight mt-0.5 leading-none">
                {metric.count}
              </p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--color-muted)] shrink-0" />
          </button>
        ))}
      </div>

      {/* 2. Daily Action Indicators (Overdue, Due Today, Today's Visits) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {indicators.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`group w-full text-left px-4 py-3.5 rounded-lg bg-[var(--color-surface)] border transition-[background-color,border-color,transform] duration-150 ease-out active:translate-y-[1px] flex flex-col justify-between gap-2.5 ${
                item.isUrgent
                  ? 'border-[var(--color-danger-border)] hover:bg-[var(--color-danger-soft)]/35'
                  : 'border-[var(--color-rule)] hover:border-[var(--color-rule-strong)] hover:bg-[var(--color-surface-subtle)]/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <span className="text-xs font-medium text-[var(--color-muted)] leading-snug">
                  {item.label}
                </span>
                <Icon
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    item.isUrgent ? 'text-[var(--color-danger)]' : 'text-[var(--color-muted)]'
                  }`}
                />
              </div>

              <div className="flex items-baseline justify-between gap-2 w-full">
                <span
                  className={`font-display text-2xl font-bold tracking-tight tabular-nums leading-none ${
                    item.isUrgent ? 'text-[var(--color-danger)]' : 'text-[var(--color-ink)]'
                  }`}
                >
                  {item.count}
                </span>

                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-muted)] group-hover:text-[var(--color-accent)] transition-colors whitespace-nowrap">
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="w-3 h-3 transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
