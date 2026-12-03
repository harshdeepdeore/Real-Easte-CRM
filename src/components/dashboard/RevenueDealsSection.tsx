import React, { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { formatINR } from '../../utils/formatters';
import type { PeriodFilter } from '../../types/crm';
import {
  IndianRupee,
  TrendingUp,
  Building,
  CheckCircle2,
  Clock,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';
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

  const [showCustomPicker, setShowCustomPicker] = useState(false);

  const handlePeriodChange = (p: PeriodFilter) => {
    setPeriodFilter(p);
    setShowCustomPicker(p === 'custom');
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle p-5 space-y-5">
      {/* Header & Period Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <IndianRupee className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight flex items-center gap-2">
              Brokerage & Deals Performance
              <span className="text-[11px] font-normal text-slate-400">
                (Derived from transaction ledger)
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Track actual commission collected, pending payouts, closed units, and gross property sales
            </p>
          </div>
        </div>

        {/* Period Selector Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 self-start lg:self-auto">
          {(['week', 'month', 'year', 'custom'] as PeriodFilter[]).map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => handlePeriodChange(period)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                periodFilter === period
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              {period === 'week' && 'This Week'}
              {period === 'month' && 'This Month'}
              {period === 'year' && 'This Year'}
              {period === 'custom' && 'Custom Range'}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Date Range Controls */}
      {showCustomPicker && (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold text-slate-700 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" /> Filter Date Range:
          </span>
          <div className="flex items-center gap-2">
            <label className="text-slate-500">From:</label>
            <input
              type="date"
              value={customDateRange.start}
              onChange={(e) =>
                setCustomDateRange({ ...customDateRange, start: e.target.value })
              }
              className="rounded border border-slate-300 px-2 py-1 bg-white text-slate-800"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-slate-500">To:</label>
            <input
              type="date"
              value={customDateRange.end}
              onChange={(e) =>
                setCustomDateRange({ ...customDateRange, end: e.target.value })
              }
              className="rounded border border-slate-300 px-2 py-1 bg-white text-slate-800"
            />
          </div>
        </div>
      )}

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Metric 1: Brokerage Earned */}
        <div className="p-4 rounded-xl border border-emerald-200/70 bg-emerald-50/20 space-y-1">
          <div className="flex items-center justify-between text-xs text-emerald-800 font-medium">
            <span>Brokerage Received</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-emerald-700 tracking-tight">
            {formatINR(revenueStats.brokerageEarned, true)}
          </p>
          <p className="text-[11px] text-emerald-600">
            Full/partial payouts received in period
          </p>
        </div>

        {/* Metric 2: Pending Brokerage */}
        <div className="p-4 rounded-xl border border-amber-200/70 bg-amber-50/20 space-y-1">
          <div className="flex items-center justify-between text-xs text-amber-800 font-medium">
            <span>Pending Brokerage</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-amber-700 tracking-tight">
            {formatINR(revenueStats.pendingBrokerage, true)}
          </p>
          <p className="text-[11px] text-amber-600">
            Awaiting builder milestone release
          </p>
        </div>

        {/* Metric 3: Deals Closed & Units */}
        <div className="p-4 rounded-xl border border-indigo-200/70 bg-indigo-50/20 space-y-1">
          <div className="flex items-center justify-between text-xs text-indigo-800 font-medium">
            <span>Deals & Units Sold</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-indigo-700 tracking-tight">
            {revenueStats.dealsClosed} Deals <span className="text-sm font-normal text-slate-500">({revenueStats.unitsSold} units)</span>
          </p>
          <p className="text-[11px] text-indigo-600">
            Successfully closed transactions
          </p>
        </div>

        {/* Metric 4: Total Property Transaction Value (GMV) */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
            <span>Property Sales Value (GMV)</span>
            <Building className="w-4 h-4 text-slate-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {formatINR(revenueStats.totalTransactionValue, true)}
          </p>
          <p className="text-[11px] text-slate-400">
            Gross builder sales value (not broker income)
          </p>
        </div>
      </div>

      {/* Brokerage Trend Chart */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-600" /> Brokerage Trend (in ₹ Lakhs)
          </h4>
          <span className="text-xs text-slate-400">
            Showing {periodFilter} trendline
          </span>
        </div>

        <div className="h-44 sm:h-52 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueStats.trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="brokerageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="period" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}L`} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-slate-900 text-white p-2.5 rounded-lg shadow-lg text-xs space-y-1 border border-slate-800">
                        <p className="font-semibold text-slate-200">{label}</p>
                        <p className="text-emerald-400 font-bold">
                          Brokerage: ₹{payload[0].value} Lakhs
                        </p>
                        <p className="text-slate-400 text-[11px]">
                          Deals: {payload[0].payload.dealCount}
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
                stroke="#4f46e5"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#brokerageGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Footer link to Deals & Revenue Page */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-500">
          Showing calculated commission across all active builder projects
        </span>
        <button
          type="button"
          onClick={() => setActivePage('deals')}
          className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
        >
          <span>View detailed deals ledger</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
