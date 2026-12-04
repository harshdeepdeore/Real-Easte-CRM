import React, { useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { DealStatusBadge, PaymentStatusBadge } from '../components/ui/Badge';
import { formatINR, formatDisplayDate, getClientDisplayName } from '../utils/formatters';
import type { DealStatus, BrokeragePaymentStatus, PeriodFilter } from '../types/crm';
import { Plus } from 'lucide-react';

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
  const [todayStr] = useState(() => new Date().toISOString().split('T')[0]);

  // New Deal Form State
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id || '');
  const [propertyName, setPropertyName] = useState('Godrej Hillside');
  const [unitDetails, setUnitDetails] = useState('Tower C, Flat 1403 (3 BHK)');
  const [developer, setDeveloper] = useState('Godrej Properties');
  const [unitsSold, setUnitsSold] = useState<number>(1);
  const [propertyPriceLakhs, setPropertyPriceLakhs] = useState<number>(125);
  const [brokeragePercent, setBrokeragePercent] = useState<number>(2.0);
  const [brokerageReceivedLakhs, setBrokerageReceivedLakhs] = useState<number>(1.5);
  const [dealStatus, setDealStatus] = useState<DealStatus>('Closed');
  const [dealDate, setDealDate] = useState(todayStr);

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
      clientName: getClientDisplayName(client),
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
      {/* Period, Status Filter & Primary Action */}
      <div className="bg-[var(--color-surface)] p-4 rounded-lg border border-[var(--color-rule)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center bg-[var(--color-surface-subtle)] p-0.5 rounded-md border border-[var(--color-rule)]">
            {(['week', 'month', 'year', 'custom'] as PeriodFilter[]).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setPeriodFilter(period)}
                className={`text-xs px-2.5 py-1 rounded transition-colors whitespace-nowrap ${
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

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Closed', 'In Progress', 'Cancelled'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setDealStatusFilter(status)}
                className={`text-xs px-2.5 py-1 rounded-md transition-colors whitespace-nowrap border ${
                  dealStatusFilter === status
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent-border)] font-semibold'
                    : 'bg-[var(--color-surface-subtle)] text-[var(--color-ink-2)] border-transparent hover:bg-[var(--color-surface-muted)] font-medium'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddDealModalOpen(true)}
        >
          Record New Deal
        </Button>
      </div>

      {/* Single Hairline-Divided Summary Strip */}
      <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-rule)]">
        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)] shrink-0" />
            <span>Brokerage received</span>
          </p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums tracking-tight">
            {formatINR(revenueStats.brokerageEarned, true)}
          </p>
        </div>

        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-warn)] shrink-0" />
            <span>Pending balance</span>
          </p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums tracking-tight">
            {formatINR(revenueStats.pendingBrokerage, true)}
          </p>
        </div>

        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)]">Closed deals</p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums tracking-tight">
            {revenueStats.dealsClosed}{' '}
            <span className="text-xs font-normal text-[var(--color-muted)]">
              ({revenueStats.unitsSold} units)
            </span>
          </p>
        </div>

        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)]">Property sales value (GMV)</p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums tracking-tight">
            {formatINR(revenueStats.totalTransactionValue, true)}
          </p>
        </div>
      </div>

      {/* Deals Ledger Table */}
      <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--color-rule)] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">
            Transaction Ledger ({filteredDeals.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[var(--color-surface-subtle)] border-b border-[var(--color-rule)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <th className="py-2.5 pl-5 pr-3">Deal & Date</th>
                <th className="py-2.5 px-3">Client & Property</th>
                <th className="py-2.5 px-3">Units</th>
                <th className="py-2.5 px-3">Sales Value</th>
                <th className="py-2.5 px-3">Rate</th>
                <th className="py-2.5 px-3">Agreed</th>
                <th className="py-2.5 px-3">Received</th>
                <th className="py-2.5 px-3">Balance</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 pr-5">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)]">
              {filteredDeals.map((deal) => (
                <tr key={deal.id} className="hover:bg-[var(--color-surface-subtle)]/70 transition-colors">
                  <td className="py-3 pl-5 pr-3 tabular-nums whitespace-nowrap">
                    <span className="font-semibold text-[var(--color-ink)]">{deal.dealNumber}</span>
                    <p className="text-[11px] text-[var(--color-muted)]">
                      {formatDisplayDate(deal.dealDate)}
                    </p>
                  </td>

                  <td className="py-3 px-3">
                    <p className="font-semibold text-[var(--color-ink)]">{deal.clientName}</p>
                    <p className="text-[11px] text-[var(--color-muted)]">
                      {deal.propertyName} · {deal.unitDetails}
                    </p>
                  </td>

                  <td className="py-3 px-3 font-medium text-[var(--color-ink)] tabular-nums">
                    {deal.unitsSold || 1}
                  </td>

                  <td className="py-3 px-3 font-medium text-[var(--color-ink)] tabular-nums whitespace-nowrap">
                    {formatINR(deal.propertyTransactionValue, true)}
                  </td>

                  <td className="py-3 px-3 text-[var(--color-muted)] tabular-nums">
                    {deal.brokeragePercentage}%
                  </td>

                  <td className="py-3 px-3 font-semibold text-[var(--color-ink)] tabular-nums whitespace-nowrap">
                    {formatINR(deal.agreedBrokerage)}
                  </td>

                  <td className="py-3 px-3 font-medium text-[var(--color-success)] tabular-nums whitespace-nowrap">
                    {formatINR(deal.brokerageReceived)}
                  </td>

                  <td className="py-3 px-3 font-medium text-[var(--color-warn)] tabular-nums whitespace-nowrap">
                    {formatINR(deal.remainingBalance)}
                  </td>

                  <td className="py-3 px-3">
                    <DealStatusBadge status={deal.dealStatus} size="sm" />
                  </td>

                  <td className="py-3 pl-3 pr-5">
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
        title="Record New Deal"
        subtitle="Log deal value and brokerage receivable"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateDeal} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="deal-client"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Client
              </label>
              <select
                id="deal-client"
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getClientDisplayName(c)}{c.requirement ? ` (${c.requirement})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="deal-developer"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Developer / Builder
              </label>
              <input
                id="deal-developer"
                type="text"
                required
                value={developer}
                onChange={(e) => setDeveloper(e.target.value)}
                placeholder="e.g. Godrej Properties"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="deal-property"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Project / Property
              </label>
              <input
                id="deal-property"
                type="text"
                required
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                placeholder="e.g. Godrej Hillside"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>

            <div>
              <label
                htmlFor="deal-unit"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Unit Details
              </label>
              <input
                id="deal-unit"
                type="text"
                required
                value={unitDetails}
                onChange={(e) => setUnitDetails(e.target.value)}
                placeholder="e.g. Tower B, Flat 1204 (3 BHK)"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] rounded-lg">
            <div>
              <label
                htmlFor="deal-units"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Units Sold
              </label>
              <input
                id="deal-units"
                type="number"
                min="1"
                value={unitsSold}
                onChange={(e) => setUnitsSold(Number(e.target.value))}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="deal-price"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Price (₹ Lakhs)
              </label>
              <input
                id="deal-price"
                type="number"
                step="5"
                min="10"
                value={propertyPriceLakhs}
                onChange={(e) => setPropertyPriceLakhs(Number(e.target.value))}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="deal-rate"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Brokerage %
              </label>
              <input
                id="deal-rate"
                type="number"
                step="0.25"
                min="0.5"
                max="10"
                value={brokeragePercent}
                onChange={(e) => setBrokeragePercent(Number(e.target.value))}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="deal-received"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Received (₹ L)
              </label>
              <input
                id="deal-received"
                type="number"
                step="0.25"
                min="0"
                value={brokerageReceivedLakhs}
                onChange={(e) => setBrokerageReceivedLakhs(Number(e.target.value))}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 p-3 bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] rounded-md text-xs tabular-nums">
            <div>
              <span className="text-[var(--color-muted)]">Agreed:</span>
              <p className="font-semibold text-[var(--color-ink)]">{formatINR(agreedBrokerage)}</p>
            </div>
            <div>
              <span className="text-[var(--color-muted)]">Received:</span>
              <p className="font-semibold text-[var(--color-success)]">{formatINR(brokerageReceived)}</p>
            </div>
            <div>
              <span className="text-[var(--color-muted)]">Balance:</span>
              <p className="font-semibold text-[var(--color-warn)]">{formatINR(remainingBalance)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="deal-status"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Deal Status
              </label>
              <select
                id="deal-status"
                value={dealStatus}
                onChange={(e) => setDealStatus(e.target.value as DealStatus)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              >
                <option value="Closed">Closed</option>
                <option value="In Progress">In Progress</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="deal-date"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Deal Date
              </label>
              <input
                id="deal-date"
                type="date"
                required
                value={dealDate}
                onChange={(e) => setDealDate(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--color-rule)]">
            <Button type="button" variant="secondary" onClick={() => setIsAddDealModalOpen(false)}>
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
