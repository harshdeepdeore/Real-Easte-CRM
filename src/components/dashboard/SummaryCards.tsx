import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { AlertCircle, Clock, CalendarDays, ArrowRight } from 'lucide-react';

export const SummaryCards: React.FC = () => {
  const {
    overdueFollowUps,
    todayFollowUps,
    todayMeetings,
    setActivePage,
    setFollowUpFilterTab,
    setMeetingsFilter,
  } = useCrm();

  const activeTodayVisits = todayMeetings.filter((m) => m.status !== 'Completed').length;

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
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      {indicators.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`group w-full text-left px-4 py-3.5 rounded-[10px] bg-[var(--color-surface)] border transition-[background-color,border-color,transform] duration-150 ease-out active:translate-y-[1px] flex flex-col justify-between gap-2.5 ${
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
  );
};
