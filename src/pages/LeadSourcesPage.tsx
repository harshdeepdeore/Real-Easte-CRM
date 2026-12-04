import React from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { formatINR } from '../utils/formatters';
import { Sparkles, Info } from 'lucide-react';

export const LeadSourcesPage: React.FC = () => {
  const { leadSourceStats, simulateMockLeadInflux } = useCrm();

  const totalInquiries = leadSourceStats.reduce((sum, s) => sum + s.count, 0);
  const activeChannels = leadSourceStats.filter((s) => s.count > 0).length;
  const totalClosed = leadSourceStats.reduce((sum, s) => sum + s.closedDeals, 0);
  const totalBrokerage = leadSourceStats.reduce((sum, s) => sum + s.totalBrokerage, 0);

  return (
    <div className="space-y-5">
      {/* Compact Header Bar */}
      <div className="bg-[var(--color-surface)] p-4 rounded-lg border border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-[var(--color-muted)]">
          Acquisition volume, high-intent lead share, and closed brokerage yield by channel.
        </p>

        <Button
          variant="secondary"
          size="md"
          leftIcon={<Sparkles className="w-4 h-4 text-[var(--color-accent)]" />}
          onClick={simulateMockLeadInflux}
        >
          Simulate Inbound Lead
        </Button>
      </div>

      {/* Simulated Portals Notice */}
      <div className="px-4 py-3 rounded-lg bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] flex items-start gap-2.5 text-xs text-[var(--color-ink-2)]">
        <Info className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold text-[var(--color-ink)]">Demo Data Environment:</span>{' '}
          Channel figures reflect your current local CRM records and simulated inbound leads. Live portal webhooks connect in a later stage.
        </p>
      </div>

      {/* Single Hairline-Divided KPI Summary Strip */}
      <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-rule)]">
        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)]">Total enquiries</p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums">{totalInquiries}</p>
        </div>
        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)]">Active channels</p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums">{activeChannels}</p>
        </div>
        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)]">Closed deals</p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums">{totalClosed}</p>
        </div>
        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)]">Attributed brokerage</p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums">
            {formatINR(totalBrokerage, true)}
          </p>
        </div>
      </div>

      {/* Channel Comparison Table */}
      <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--color-rule)]">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">
            Channel Performance Breakdown
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[var(--color-surface-subtle)] border-b border-[var(--color-rule)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <th className="py-2.5 pl-5 pr-3">Channel</th>
                <th className="py-2.5 px-3">Inquiries</th>
                <th className="py-2.5 px-3">Share</th>
                <th className="py-2.5 px-3">Hot Leads</th>
                <th className="py-2.5 px-3">Closed Deals</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Brokerage Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)]">
              {leadSourceStats.map((item) => (
                <tr key={item.source} className="hover:bg-[var(--color-surface-subtle)]/70 transition-colors">
                  <td className="py-3 pl-5 pr-3 font-semibold text-[var(--color-ink)]">
                    {item.source}
                  </td>
                  <td className="py-3 px-3 font-medium text-[var(--color-ink)] tabular-nums">
                    {item.count}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-20 bg-[var(--color-surface-muted)] h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[var(--color-accent)] h-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                      <span className="text-[var(--color-ink-2)] tabular-nums">
                        {item.percentage}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-medium text-[var(--color-ink-2)] tabular-nums">
                    {item.hotLeads}
                  </td>
                  <td className="py-3 px-3 font-medium text-[var(--color-ink-2)] tabular-nums">
                    {item.closedDeals}
                  </td>
                  <td className="py-3 pl-3 pr-5 text-right font-semibold text-[var(--color-ink)] tabular-nums">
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
