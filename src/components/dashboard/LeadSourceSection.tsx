import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { formatINR } from '../../utils/formatters';
import { ArrowRight } from 'lucide-react';

export const LeadSourceSection: React.FC = () => {
  const { leadSourceStats, setActivePage } = useCrm();

  const activeSources = leadSourceStats.filter((item) => item.count > 0);

  const barShadeMap: Record<string, string> = {
    MagicBricks: 'bg-indigo-600',
    'Meta Ads': 'bg-indigo-400',
    Referral: 'bg-emerald-600',
    '99acres': 'bg-sky-600',
    'Housing.com': 'bg-amber-500',
    'Walk-in': 'bg-slate-600',
    Website: 'bg-slate-400',
    Other: 'bg-slate-300',
  };

  return (
    <div className="h-full bg-[var(--color-surface)] rounded-[10px] border border-[var(--color-rule)] p-4 sm:p-5 space-y-4 flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-sm font-semibold text-[var(--color-ink)] tracking-tight">
            Lead Sources
          </h3>

          <button
            type="button"
            onClick={() => setActivePage('lead-sources')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] whitespace-nowrap shrink-0"
          >
            <span>Channel ROI</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Stacked Distribution Track */}
        {activeSources.length > 0 && (
          <div
            className="h-2 w-full bg-[var(--color-surface-muted)] rounded-full overflow-hidden flex"
            aria-label="Lead distribution across sources"
          >
            {activeSources.map((item) => (
              <div
                key={item.source}
                style={{ width: `${Math.max(item.percentage, 3)}%` }}
                className={`${barShadeMap[item.source] || 'bg-slate-400'} h-full`}
                title={`${item.source}: ${item.count} leads (${item.percentage}%)`}
              />
            ))}
          </div>
        )}

        {/* Compact Source Rows */}
        {activeSources.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--color-muted)]">
            No lead source records available.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-rule)]">
            {activeSources.map((item) => (
              <div
                key={item.source}
                className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      barShadeMap[item.source] || 'bg-slate-400'
                    }`}
                  />
                  <span className="font-medium text-[var(--color-ink)] truncate">
                    {item.source}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  {item.totalBrokerage > 0 && (
                    <span className="text-[11px] font-medium text-[var(--color-success)]">
                      {formatINR(item.totalBrokerage, true)}
                    </span>
                  )}
                  <span className="text-[var(--color-muted)] w-9 text-right">
                    {item.percentage}%
                  </span>
                  <span className="font-semibold text-[var(--color-ink)] w-6 text-right">
                    {item.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
