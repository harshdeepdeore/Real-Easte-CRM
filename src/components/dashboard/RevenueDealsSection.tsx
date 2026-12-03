import React, { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { formatINR } from '../../utils/formatters';
import type { PeriodFilter } from '../../types/crm';
import { ArrowRight } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const RevenueDealsSection: React.FC = () => {
  const {
    revenueStats,
    periodFilter,
    setPeriodFilter,
    customDateRange,
    setCustomDateRange,
    setActivePage,
  } = useCrm();

  const [showCustomPicker, setShowCustomPicker] = useState(periodFilter === 'custom');

  const handlePeriodChange = (p: PeriodFilter) => {
    setPeriodFilter(p);
    setShowCustomPicker(p === 'custom');
  };

  return (
    <div className="bg-[var(--color-surface)] rounded-[10px] border border-[var(--color-rule)] p-4 sm:p-5 space-y-4">
      {/* Header & Compact Period Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-sm font-semibold text-[var(--color-ink)] tracking-tight">
            Brokerage Summary
          </h3>
          <button
            type="button"
            onClick={() => setActivePage('deals')}
            className="sm:hidden inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent)] whitespace-nowrap"
          >
            <span>Ledger</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <div className="inline-flex items-center bg-[var(--color-surface-subtle)] p-0.5 rounded-lg border border-[var(--color-rule)]">
            {(['week', 'month', 'year', 'custom'] as PeriodFilter[]).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => handlePeriodChange(period)}
                className={`px-2.5 py-1 rounded-md text-xs whitespace-nowrap transition-colors ${
                  periodFilter === period
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] font-semibold shadow-[var(--shadow-whisper)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)] font-medium'
                }`}
              >
                {period === 'week' && 'Week'}
                {period === 'month' && 'Month'}
                {period === 'year' && 'Year'}
                {period === 'custom' && 'Custom'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setActivePage('deals')}
            className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] whitespace-nowrap shrink-0"
          >
            <span>Deals ledger</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Custom Date Range Controls */}
      {showCustomPicker && (
        <div className="px-3 py-2.5 bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] rounded-lg flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-1.5 text-[var(--color-muted)]">
            <span>From</span>
            <input
              type="date"
              value={customDateRange.start}
              onChange={(e) =>
                setCustomDateRange({ ...customDateRange, start: e.target.value })
              }
              className="rounded border border-[var(--color-rule-strong)] px-2 py-1 bg-[var(--color-surface)] text-[var(--color-ink)] tabular-nums"
            />
          </label>
          <label className="flex items-center gap-1.5 text-[var(--color-muted)]">
            <span>To</span>
            <input
              type="date"
              value={customDateRange.end}
              onChange={(e) =>
                setCustomDateRange({ ...customDateRange, end: e.target.value })
              }
              className="rounded border border-[var(--color-rule-strong)] px-2 py-1 bg-[var(--color-surface)] text-[var(--color-ink)] tabular-nums"
            />
          </label>
        </div>
      )}

      {/* Restrained KPI Row — Hairline Divided */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-y border-[var(--color-rule)]">
        <div className="space-y-0.5">
          <p className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)] shrink-0" />
            <span>Brokerage received</span>
          </p>
          <p className="font-display text-lg font-bold text-[var(--color-ink)] tabular-nums">
            {formatINR(revenueStats.brokerageEarned, true)}
          </p>
        </div>

        <div className="space-y-0.5">
          <p className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-warn)] shrink-0" />
            <span>Pending brokerage</span>
          </p>
          <p className="font-display text-lg font-bold text-[var(--color-ink)] tabular-nums">
            {formatINR(revenueStats.pendingBrokerage, true)}
          </p>
        </div>

        <div className="space-y-0.5">
          <p className="text-xs text-[var(--color-muted)]">Closed deals</p>
          <p className="font-display text-lg font-bold text-[var(--color-ink)] tabular-nums">
            {revenueStats.dealsClosed}{' '}
            <span className="text-xs font-normal text-[var(--color-muted)]">
              ({revenueStats.unitsSold} units)
            </span>
          </p>
        </div>

        <div className="space-y-0.5">
          <p className="text-xs text-[var(--color-muted)]">Gross sales value</p>
          <p className="font-display text-lg font-bold text-[var(--color-ink)] tabular-nums">
            {formatINR(revenueStats.totalTransactionValue, true)}
          </p>
        </div>
      </div>

      {/* Compact Brokerage Trend Sparkline */}
      <div className="h-32 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenueStats.trendData} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="brokerageGradSubtle" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4338ca" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#4338ca" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="period"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `₹${v}L`}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-[var(--color-ink)] text-[var(--color-surface)] px-2.5 py-2 rounded-lg text-xs space-y-0.5 shadow-sm">
                      <p className="font-medium opacity-80">{label}</p>
                      <p className="font-semibold tabular-nums">
                        ₹{payload[0].value} Lakhs
                      </p>
                      <p className="text-[11px] opacity-75 tabular-nums">
                        {payload[0].payload.dealCount} deals
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="brokerage"
              stroke="#4338ca"
              strokeWidth={1.75}
              fillOpacity={1}
              fill="url(#brokerageGradSubtle)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
