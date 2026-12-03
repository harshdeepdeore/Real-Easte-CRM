import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { formatINR } from '../../utils/formatters';
import { Share2, ArrowRight, Sparkles, ExternalLink } from 'lucide-react';

export const LeadSourceSection: React.FC = () => {
  const { leadSourceStats, setActivePage, simulateMockLeadInflux } = useCrm();

  const sourceColorMap: Record<string, string> = {
    MagicBricks: 'bg-rose-500',
    'Meta Ads': 'bg-blue-600',
    '99acres': 'bg-emerald-600',
    'Housing.com': 'bg-amber-500',
    Referral: 'bg-indigo-600',
    'Walk-in': 'bg-purple-600',
    Website: 'bg-teal-600',
    Other: 'bg-slate-400',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Share2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight flex items-center gap-2">
              Lead Sources & Channel Performance
            </h3>
            <p className="text-xs text-slate-500">
              Acquisition distribution across property portals, paid campaigns, and direct referrals
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={simulateMockLeadInflux}
            className="text-xs px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors font-medium flex items-center gap-1 border border-indigo-200/60"
            title="Inject simulated inquiry from a random portal"
          >
            <Sparkles className="w-3 h-3 text-indigo-500" />
            <span>Simulate Lead</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('lead-sources')}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
          >
            <span>Details</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Visual Stacked Progress Bar */}
      <div className="space-y-1.5">
        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
          {leadSourceStats.map((item) => (
            <div
              key={item.source}
              style={{ width: `${Math.max(item.percentage, 2)}%` }}
              className={`${sourceColorMap[item.source] || 'bg-slate-400'} h-full transition-all`}
              title={`${item.source}: ${item.count} leads (${item.percentage}%)`}
            />
          ))}
        </div>
        <p className="text-[10px] text-slate-400 text-right">
          Hover segments for portal distribution share
        </p>
      </div>

      {/* Grid of Sources */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
        {leadSourceStats.map((item) => (
          <div
            key={item.source}
            className="p-3 rounded-lg border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    sourceColorMap[item.source] || 'bg-slate-400'
                  }`}
                />
                <span className="text-xs font-semibold text-slate-900 truncate">
                  {item.source}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-800">
                {item.count}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Share: {item.percentage}%</span>
              <span>Hot: {item.hotLeads}</span>
            </div>

            {item.totalBrokerage > 0 && (
              <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Earned:</span>
                <span className="font-semibold text-emerald-700">
                  {formatINR(item.totalBrokerage, true)}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span>Demo environment: Simulated portal lead feeds</span>
        <button
          type="button"
          onClick={() => setActivePage('lead-sources')}
          className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
        >
          <span>View acquisition ROI & channel metrics</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
