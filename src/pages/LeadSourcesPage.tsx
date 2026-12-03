import React from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { formatINR } from '../utils/formatters';
import { Share2, Sparkles, TrendingUp, Info } from 'lucide-react';

export const LeadSourcesPage: React.FC = () => {
  const { leadSourceStats, simulateMockLeadInflux } = useCrm();

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200/90 shadow-subtle">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Lead Source & Portal Analytics
            </h2>
            <p className="text-xs text-slate-500">
              Acquisition channels, lead conversion rates, and brokerage yield per portal
            </p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Sparkles className="w-4 h-4 text-indigo-600" />}
          onClick={simulateMockLeadInflux}
        >
          Simulate Inbound Lead
        </Button>
      </div>

      {/* Demo notice pill */}
      <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200 flex items-start gap-2.5 text-xs text-indigo-900">
        <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold">Simulated Portals Environment:</span> Lead channels below are derived from your client records and mock inquiry simulations. Webhooks and live portal integrations (MagicBricks Webhooks, Meta Lead Ads Graph API) will connect in future stages.
        </p>
      </div>

      {/* Channel Performance Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {leadSourceStats.map((source) => (
          <div
            key={source.source}
            className="p-4 rounded-xl border border-slate-200/90 bg-white shadow-subtle hover:shadow-card transition-all space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">{source.source}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {source.percentage}% Share
              </span>
            </div>

            <div className="space-y-1 pt-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Total Inquiries:</span>
                <span className="font-bold text-slate-900">{source.count}</span>
              </div>
              <div className="flex justify-between">
                <span>Hot Leads:</span>
                <span className="font-semibold text-rose-600">{source.hotLeads}</span>
              </div>
              <div className="flex justify-between">
                <span>Deals Closed:</span>
                <span className="font-semibold text-slate-800">{source.closedDeals}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Brokerage Yield:</span>
              <span className="font-bold text-emerald-700">
                {formatINR(source.totalBrokerage, true)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Channel Comparison Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-600" /> Channel Comparison & Conversion Summary
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Lead Source Channel</th>
                <th className="py-3 px-4">Inquiry Volume</th>
                <th className="py-3 px-4">Share (%)</th>
                <th className="py-3 px-4">High Intent (Hot)</th>
                <th className="py-3 px-4">Closed Deals</th>
                <th className="py-3 px-4">Total Brokerage Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leadSourceStats.map((item) => (
                <tr key={item.source} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    {item.source}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-800">
                    {item.count}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                      <span className="text-slate-600 font-mono">{item.percentage}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-rose-600">
                    {item.hotLeads}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    {item.closedDeals}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-700">
                    {formatINR(item.totalBrokerage)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
