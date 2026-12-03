import React, { useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { DealStatusBadge, PaymentStatusBadge } from '../components/ui/Badge';
import { formatINR, formatDisplayDate, getClientDisplayName } from '../utils/formatters';
import type { DealStatus, BrokeragePaymentStatus, PeriodFilter } from '../types/crm';
import {
  IndianRupee,
  Plus,
  Building,
  CheckCircle2,
  Clock,
  Layers,
  Calendar,
} from 'lucide-react';

export const DealsRevenuePage: React.FC = () => {
  const {
    deals,
    clients,
    addDeal,
    revenueStats,
    periodFilter,
    setPeriodFilter,
  } = useCrm();

  const [isAddDealModalOpen, setIsAddDealModalOpen] = useState(false);
  const [dealStatusFilter, setDealStatusFilter] = useState<'All' | DealStatus>('All');

  // New Deal Form State
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id || '');
  const [propertyName, setPropertyName] = useState('Godrej Hillside');
  const [unitDetails, setUnitDetails] = useState('Tower C, Flat 1403 (3 BHK)');
  const [developer, setDeveloper] = useState('Godrej Properties');
  const [unitsSold, setUnitsSold] = useState<number>(1);
  const [propertyPriceLakhs, setPropertyPriceLakhs] = useState<number>(125); // ₹1.25 Cr
  const [brokeragePercent, setBrokeragePercent] = useState<number>(2.0); // 2%
  const [brokerageReceivedLakhs, setBrokerageReceivedLakhs] = useState<number>(1.5);
  const [dealStatus, setDealStatus] = useState<DealStatus>('Closed');
  const [dealDate, setDealDate] = useState(new Date().toISOString().split('T')[0]);

  // Derived financial computations for the form
  const propertyTransactionValue = propertyPriceLakhs * 100000;
  const agreedBrokerage = Math.round(propertyTransactionValue * (brokeragePercent / 100));
  const brokerageReceived = Math.round(brokerageReceivedLakhs * 100000);
  const remainingBalance = Math.max(0, agreedBrokerage - brokerageReceived);

  const paymentStatus: BrokeragePaymentStatus =
    brokerageReceived >= agreedBrokerage
      ? 'Received'
      : brokerageReceived > 0
      ? 'Partially Received'
      : 'Pending';

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === selectedClientId);
    if (!client) return;

    addDeal({
      clientId: client.id,
      clientName: client.name,
      propertyName,
      unitDetails,
      unitsSold,
      propertyTransactionValue,
      brokeragePercentage: brokeragePercent,
      agreedBrokerage,
      brokerageReceived,
      remainingBalance,
      dealStatus,
      paymentStatus,
      dealDate,
      developerOrSeller: developer,
    });

    setIsAddDealModalOpen(false);
  };

  const filteredDeals = deals.filter((d) => {
    if (dealStatusFilter !== 'All' && d.dealStatus !== dealStatusFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200/90 shadow-subtle">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Deals & Brokerage Revenue Ledger
            </h2>
            <p className="text-xs text-slate-500">
              Transparently track agreed brokerage, receivables, remaining balances, and property GMV
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddDealModalOpen(true)}
        >
          Record New Deal
        </Button>
      </div>

      {/* Period Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Date Window:
          </span>
          {(['week', 'month', 'year', 'custom'] as PeriodFilter[]).map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setPeriodFilter(period)}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors font-medium ${
                periodFilter === period
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {period === 'week' && 'This Week'}
              {period === 'month' && 'This Month'}
              {period === 'year' && 'This Year'}
              {period === 'custom' && 'Custom'}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 mr-1">Deal Status:</span>
          {(['All', 'Closed', 'In Progress', 'Cancelled'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setDealStatusFilter(status)}
              className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                dealStatusFilter === status
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Financial Metrics Cards (Strict separation between GMV and Broker Commission) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/30">
          <div className="flex items-center justify-between text-xs text-emerald-800 font-medium">
            <span>Brokerage Received</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {formatINR(revenueStats.brokerageEarned, true)}
          </p>
          <p className="text-[11px] text-emerald-600">Net commission collected</p>
        </div>

        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/30">
          <div className="flex items-center justify-between text-xs text-amber-800 font-medium">
            <span>Pending Brokerage Balance</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-amber-700 mt-1">
            {formatINR(revenueStats.pendingBrokerage, true)}
          </p>
          <p className="text-[11px] text-amber-600">Uncollected commission receivable</p>
        </div>

        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/30">
          <div className="flex items-center justify-between text-xs text-indigo-800 font-medium">
            <span>Closed Deals & Units</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-indigo-700 mt-1">
            {revenueStats.dealsClosed} Deals ({revenueStats.unitsSold} units)
          </p>
          <p className="text-[11px] text-indigo-600">Units sold in filtered period</p>
        </div>

        <div className="p-4 rounded-xl border border-slate-300 bg-slate-50/70">
          <div className="flex items-center justify-between text-xs text-slate-700 font-medium">
            <span>Property Sales Value (GMV)</span>
            <Building className="w-4 h-4 text-slate-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {formatINR(revenueStats.totalTransactionValue, true)}
          </p>
          <p className="text-[11px] text-slate-500">Gross property sale consideration</p>
        </div>
      </div>

      {/* Deals Ledger Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="text-sm font-semibold text-slate-900">
            Transaction Ledger ({filteredDeals.length})
          </h3>
          <span className="text-xs text-slate-400">
            All records derived from verified builder registrations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Deal # & Date</th>
                <th className="py-3 px-4">Client & Property</th>
                <th className="py-3 px-4">Units</th>
                <th className="py-3 px-4">Property Price (GMV)</th>
                <th className="py-3 px-4">Comm. %</th>
                <th className="py-3 px-4">Agreed Brokerage</th>
                <th className="py-3 px-4">Received</th>
                <th className="py-3 px-4">Remaining Balance</th>
                <th className="py-3 px-4">Deal Status</th>
                <th className="py-3 px-4">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDeals.map((deal) => (
                <tr key={deal.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-semibold text-slate-900">{deal.dealNumber}</span>
                    <p className="text-[11px] text-slate-400">{formatDisplayDate(deal.dealDate)}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900">{deal.clientName}</p>
                    <p className="text-[11px] text-slate-500">{deal.propertyName} • {deal.unitDetails}</p>
                  </td>

                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    {deal.unitsSold || 1}
                  </td>

                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    {formatINR(deal.propertyTransactionValue, true)}
                  </td>

                  <td className="py-3.5 px-4 text-slate-600 font-medium">
                    {deal.brokeragePercentage}%
                  </td>

                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {formatINR(deal.agreedBrokerage)}
                  </td>

                  <td className="py-3.5 px-4 font-semibold text-emerald-700">
                    {formatINR(deal.brokerageReceived)}
                  </td>

                  <td className="py-3.5 px-4 font-semibold text-amber-700">
                    {formatINR(deal.remainingBalance)}
                  </td>

                  <td className="py-3.5 px-4">
                    <DealStatusBadge status={deal.dealStatus} size="sm" />
                  </td>

                  <td className="py-3.5 px-4">
                    <PaymentStatusBadge status={deal.paymentStatus} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record New Deal Modal */}
      <Modal
        isOpen={isAddDealModalOpen}
        onClose={() => setIsAddDealModalOpen(false)}
        title="Record New Property Deal"
        subtitle="Log a closed or in-progress deal with auto-calculated brokerage metrics"
        maxWidth="xl"
      >
        <form onSubmit={handleCreateDeal} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Client
              </label>
              <select
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getClientDisplayName(c)}{c.requirement ? ` (${c.requirement})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Developer / Builder
              </label>
              <input
                type="text"
                required
                value={developer}
                onChange={(e) => setDeveloper(e.target.value)}
                placeholder="e.g. Godrej Properties"
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Project / Property Name
              </label>
              <input
                type="text"
                required
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                placeholder="e.g. Godrej Hillside"
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Unit / Flat Details
              </label>
              <input
                type="text"
                required
                value={unitDetails}
                onChange={(e) => setUnitDetails(e.target.value)}
                placeholder="e.g. Tower B, Flat 1204 (3 BHK)"
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          {/* Pricing & Brokerage Auto-Calculations */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Units Sold
              </label>
              <input
                type="number"
                min="1"
                value={unitsSold}
                onChange={(e) => setUnitsSold(Number(e.target.value))}
                className="w-full text-sm rounded-lg border border-slate-300 px-2.5 py-1.5 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property Price (₹ Lakhs)
              </label>
              <input
                type="number"
                step="5"
                min="10"
                value={propertyPriceLakhs}
                onChange={(e) => setPropertyPriceLakhs(Number(e.target.value))}
                className="w-full text-sm rounded-lg border border-slate-300 px-2.5 py-1.5 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Brokerage %
              </label>
              <input
                type="number"
                step="0.25"
                min="0.5"
                max="10"
                value={brokeragePercent}
                onChange={(e) => setBrokeragePercent(Number(e.target.value))}
                className="w-full text-sm rounded-lg border border-slate-300 px-2.5 py-1.5 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Received (₹ Lakhs)
              </label>
              <input
                type="number"
                step="0.25"
                min="0"
                value={brokerageReceivedLakhs}
                onChange={(e) => setBrokerageReceivedLakhs(Number(e.target.value))}
                className="w-full text-sm rounded-lg border border-slate-300 px-2.5 py-1.5 text-slate-900"
              />
            </div>
          </div>

          {/* Live Calculated Output Strip */}
          <div className="grid grid-cols-3 gap-2 p-3 bg-indigo-50/50 border border-indigo-200 rounded-lg text-xs">
            <div>
              <span className="text-slate-500">Agreed Brokerage:</span>
              <p className="font-bold text-slate-900">{formatINR(agreedBrokerage)}</p>
            </div>
            <div>
              <span className="text-slate-500">Amount Received:</span>
              <p className="font-bold text-emerald-700">{formatINR(brokerageReceived)}</p>
            </div>
            <div>
              <span className="text-slate-500">Remaining Balance:</span>
              <p className="font-bold text-amber-700">{formatINR(remainingBalance)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Deal Status
              </label>
              <select
                value={dealStatus}
                onChange={(e) => setDealStatus(e.target.value as DealStatus)}
                className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
              >
                <option value="Closed">Closed</option>
                <option value="In Progress">In Progress</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Deal Date
              </label>
              <input
                type="date"
                required
                value={dealDate}
                onChange={(e) => setDealDate(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsAddDealModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Deal Record
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
