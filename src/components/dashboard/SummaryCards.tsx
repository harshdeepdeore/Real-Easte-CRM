import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { Users, Flame, SunMedium, Snowflake, UserX, ArrowRight } from 'lucide-react';
import type { InterestLevel } from '../../types/crm';

export const SummaryCards: React.FC = () => {
  const { summaryCounts, setActivePage, setClientInterestFilter } = useCrm();

  const handleCardClick = (filter: 'All' | InterestLevel) => {
    setClientInterestFilter(filter);
    setActivePage('clients');
  };

  const cards = [
    {
      title: 'Total Enquiries',
      count: summaryCounts.total,
      subtitle: 'Active CRM database',
      icon: Users,
      filter: 'All' as const,
      colorClass: 'text-slate-900',
      badgeBg: 'bg-slate-100 text-slate-700',
      borderHover: 'hover:border-slate-300',
      iconBg: 'bg-slate-100 text-slate-700',
    },
    {
      title: 'Hot Leads',
      count: summaryCounts.hot,
      subtitle: 'Immediate site visit/negotiation',
      icon: Flame,
      filter: 'Hot' as const,
      colorClass: 'text-rose-600',
      badgeBg: 'bg-rose-50 text-rose-700 border-rose-200/80',
      borderHover: 'hover:border-rose-300',
      iconBg: 'bg-rose-50 text-rose-600',
    },
    {
      title: 'Warm Leads',
      count: summaryCounts.warm,
      subtitle: 'Comparing builder options',
      icon: SunMedium,
      filter: 'Warm' as const,
      colorClass: 'text-amber-600',
      badgeBg: 'bg-amber-50 text-amber-700 border-amber-200/80',
      borderHover: 'hover:border-amber-300',
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Cold Leads',
      count: summaryCounts.cold,
      subtitle: 'Early research or delayed buy',
      icon: Snowflake,
      filter: 'Cold' as const,
      colorClass: 'text-sky-600',
      badgeBg: 'bg-sky-50 text-sky-700 border-sky-200/80',
      borderHover: 'hover:border-sky-300',
      iconBg: 'bg-sky-50 text-sky-600',
    },
    {
      title: 'Not Interested',
      count: summaryCounts.notInterested,
      subtitle: 'Leased elsewhere / budget drop',
      icon: UserX,
      filter: 'Not Interested' as const,
      colorClass: 'text-slate-500',
      badgeBg: 'bg-slate-100 text-slate-600',
      borderHover: 'hover:border-slate-300',
      iconBg: 'bg-slate-100 text-slate-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            onClick={() => handleCardClick(card.filter)}
            className={`p-4 rounded-xl bg-white border border-slate-200/90 shadow-subtle hover:shadow-card cursor-pointer transition-all duration-150 group relative flex flex-col justify-between ${card.borderHover}`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500 truncate">
                  {card.title}
                </span>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${card.iconBg}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="flex items-baseline gap-2">
                <span className={`text-2xl font-bold tracking-tight ${card.colorClass}`}>
                  {card.count}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 group-hover:text-indigo-600 transition-colors">
              <span className="truncate">{card.subtitle}</span>
              <ArrowRight className="w-3 h-3 shrink-0 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
