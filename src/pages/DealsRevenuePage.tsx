import React, { useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { DealStatusBadge, PaymentStatusBadge } from '../components/ui/Badge';
import {
  formatINR,
  formatDisplayDate,
  getClientDisplayName,
  getLocalDateIso,
} from '../utils/formatters';
import type { DealStatus, BrokeragePaymentStatus } from '../types/crm';
import { Plus, ChevronDown } from 'lucide-react';

export const DealsRevenuePage: React.FC = () => {
  const { deals, clients, addDeal } = useCrm();

  const [isAddDealModalOpen, setIsAddDealModalOpen] = useState(false);
  const [dealStatusFilter, setDealStatusFilter] = useState<'All' | DealStatus>('All');
  const [todayStr] = useState(() => getLocalDateIso());

  // Core Deal Fields
  const [selectedClientId, setSelectedClientId] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [unitDetails, setUnitDetails] = useState('');
  const [developer, setDeveloper] = useState('');
  const [unitsSoldInput, setUnitsSoldInput] = useState('1');
  const [dealStatus, setDealStatus] = useState<DealStatus>('In Progress');
  const [dealDate, setDealDate] = useState(todayStr);

  // Optional Financial Fields (leave blank -> null)
  const [showFinancials, setShowFinancials] = useState(false);
  const [propertyPriceLakhs, setPropertyPriceLakhs] = useState('');
  const [brokeragePercent, setBrokeragePercent] = useState('');
  const [brokerageReceivedLakhs, setBrokerageReceivedLakhs] = useState('');
  const [paymentStatusInput, setPaymentStatusInput] = useState<'' | BrokeragePaymentStatus>('');
  const [saving, setSaving] = useState(false);

  const effectiveClientId = selectedClientId || clients[0]?.id || '';

  const resetDealForm = () => {
    setPropertyName('');
    setUnitDetails('');
    setDeveloper('');
    setUnitsSoldInput('1');
    setDealStatus('In Progress');
    setDealDate(todayStr);
    setShowFinancials(false);
    setPropertyPriceLakhs('');
    setBrokeragePercent('');
    setBrokerageReceivedLakhs('');
    setPaymentStatusInput('');
  };

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const client = clients.find((c) => c.id === effectiveClientId);
    if (!client) return;

    const priceLakhs = propertyPriceLakhs.trim() ? Number(propertyPriceLakhs) : null;
    const ratePct = brokeragePercent.trim() ? Number(brokeragePercent) : null;
    const receivedLakhs = brokerageReceivedLakhs.trim() ? Number(brokerageReceivedLakhs) : null;

    const propertyTransactionValue =
      priceLakhs !== null && !Number.isNaN(priceLakhs) ? Math.round(priceLakhs * 100000) : null;
    const brokeragePercentage = ratePct !== null && !Number.isNaN(ratePct) ? ratePct : null;
    const agreedBrokerage =
      propertyTransactionValue !== null && brokeragePercentage !== null
        ? Math.round(propertyTransactionValue * (brokeragePercentage / 100))
        : null;
    const brokerageReceived =
      receivedLakhs !== null && !Number.isNaN(receivedLakhs)
        ? Math.round(receivedLakhs * 100000)
        : null;
    const remainingBalance =
      agreedBrokerage !== null && brokerageReceived !== null
        ? Math.max(0, agreedBrokerage - brokerageReceived)
        : null;

    const unitsSold = unitsSoldInput.trim() ? Number(unitsSoldInput) : null;

    setSaving(true);
    await addDeal({
      clientId: client.id,
      clientName: getClientDisplayName(client),
      propertyName: propertyName.trim(),
      unitDetails: unitDetails.trim(),
      unitsSold: unitsSold !== null && !Number.isNaN(unitsSold) ? unitsSold : null,
      propertyTransactionValue,
      brokeragePercentage,
      agreedBrokerage,
      brokerageReceived,
      remainingBalance,
      dealStatus,
      paymentStatus: paymentStatusInput || null,
      dealDate,
      developerOrSeller: developer.trim(),
    });
    setSaving(false);

    resetDealForm();
    setIsAddDealModalOpen(false);
  };

  const filteredDeals = deals.filter((d) => {
    if (dealStatusFilter !== 'All' && d.dealStatus !== dealStatusFilter) {
      return false;
    }
    return true;
  });

  const closedCount = deals.filter((d) => d.dealStatus === 'Closed').length;
  const inProgressCount = deals.filter((d) => d.dealStatus === 'In Progress').length;

  return (
    <div className="space-y-5">
      {/* Status Filter & Primary Action */}
      <div className="bg-[var(--color-surface)] p-4 rounded-lg border border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddDealModalOpen(true)}
        >
          Log Deal
        </Button>
      </div>

      {/* Compact Client Deal Strip (Non-Financial Focus) */}
      <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] grid grid-cols-3 divide-x divide-[var(--color-rule)]">
        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)]">Total deals</p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums">{deals.length}</p>
        </div>
        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)]">In progress</p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums">{inProgressCount}</p>
        </div>
        <div className="p-4 space-y-1">
          <p className="text-xs text-[var(--color-muted)]">Closed</p>
          <p className="text-xl font-bold text-[var(--color-ink)] tabular-nums">{closedCount}</p>
        </div>
      </div>

      {/* Deals List */}
      <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--color-rule)] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">
            Client Deals ({filteredDeals.length})
          </h2>
        </div>

        {filteredDeals.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-2">
            <p className="text-sm font-semibold text-[var(--color-ink)]">No deals recorded</p>
            <p className="text-xs text-[var(--color-muted)]">
              Log client property bookings or closed deals here. Financial fields are optional.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[var(--color-surface-subtle)] border-b border-[var(--color-rule)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                    <th className="py-2.5 pl-5 pr-3">Deal & Date</th>
                    <th className="py-2.5 px-3">Client & Property</th>
                    <th className="py-2.5 px-3">Units</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Deal Value (Opt.)</th>
                    <th className="py-2.5 pl-3 pr-5">Payment (Opt.)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)]">
                  {filteredDeals.map((deal) => (
                    <tr
                      key={deal.id}
                      className="hover:bg-[var(--color-surface-subtle)]/70 transition-colors"
                    >
                      <td className="py-3 pl-5 pr-3 tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-[var(--color-ink)]">{deal.dealNumber}</span>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          {formatDisplayDate(deal.dealDate)}
                        </p>
                      </td>

                      <td className="py-3 px-3">
                        <p className="font-semibold text-[var(--color-ink)]">{deal.clientName}</p>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          {deal.propertyName}
                          {deal.unitDetails ? ` · ${deal.unitDetails}` : ''}
                        </p>
                      </td>

                      <td className="py-3 px-3 font-medium text-[var(--color-ink)] tabular-nums">
                        {deal.unitsSold ?? '—'}
                      </td>

                      <td className="py-3 px-3">
                        <DealStatusBadge status={deal.dealStatus} size="sm" />
                      </td>

                      <td className="py-3 px-3 text-[var(--color-ink-2)] tabular-nums whitespace-nowrap">
                        {formatINR(deal.propertyTransactionValue, true)}
                      </td>

                      <td className="py-3 pl-3 pr-5">
                        {deal.paymentStatus ? (
                          <PaymentStatusBadge status={deal.paymentStatus} size="sm" />
                        ) : (
                          <span className="text-[var(--color-muted)]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Rows */}
            <div className="lg:hidden divide-y divide-[var(--color-rule)]">
              {filteredDeals.map((deal) => (
                <div key={deal.id} className="px-4 py-3.5 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-ink)]">
                        {deal.clientName}
                      </p>
                      <p className="text-[11px] text-[var(--color-muted)] tabular-nums">
                        {deal.dealNumber} · {formatDisplayDate(deal.dealDate)}
                      </p>
                    </div>
                    <DealStatusBadge status={deal.dealStatus} size="sm" />
                  </div>
                  <p className="font-medium text-[var(--color-ink-2)]">
                    {deal.propertyName}
                    {deal.unitDetails ? ` · ${deal.unitDetails}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Record New Deal Modal */}
      <Modal
        isOpen={isAddDealModalOpen}
        onClose={() => setIsAddDealModalOpen(false)}
        title="Log Deal"
        subtitle="Track a client booking or closed transaction (financial info is optional)"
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
                value={effectiveClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              >
                {clients.length === 0 ? (
                  <option value="">Add a client first</option>
                ) : (
                  clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getClientDisplayName(c)}
                      {c.requirement ? ` (${c.requirement})` : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="deal-unit"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Unit Details <span className="text-[var(--color-muted)] font-normal">(Optional)</span>
              </label>
              <input
                id="deal-unit"
                type="text"
                value={unitDetails}
                onChange={(e) => setUnitDetails(e.target.value)}
                placeholder="e.g. Tower B, Flat 1204 (3 BHK)"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>

            <div>
              <label
                htmlFor="deal-developer"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Developer / Seller <span className="text-[var(--color-muted)] font-normal">(Optional)</span>
              </label>
              <input
                id="deal-developer"
                type="text"
                value={developer}
                onChange={(e) => setDeveloper(e.target.value)}
                placeholder="e.g. Godrej Properties"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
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
                <option value="In Progress">In Progress</option>
                <option value="Closed">Closed</option>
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

            <div>
              <label
                htmlFor="deal-units"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Units <span className="text-[var(--color-muted)] font-normal">(Optional)</span>
              </label>
              <input
                id="deal-units"
                type="number"
                min="1"
                value={unitsSoldInput}
                onChange={(e) => setUnitsSoldInput(e.target.value)}
                placeholder="1"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
              />
            </div>
          </div>

          {/* Optional Financial Information */}
          <div>
            <button
              type="button"
              onClick={() => setShowFinancials((prev) => !prev)}
              aria-expanded={showFinancials}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  showFinancials ? 'rotate-180' : ''
                }`}
              />
              <span>Financial & payment details (optional)</span>
            </button>

            {showFinancials && (
              <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] rounded-lg">
                <div>
                  <label
                    htmlFor="deal-price"
                    className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                  >
                    Value (₹ Lakhs)
                  </label>
                  <input
                    id="deal-price"
                    type="number"
                    step="0.5"
                    min="0"
                    value={propertyPriceLakhs}
                    onChange={(e) => setPropertyPriceLakhs(e.target.value)}
                    placeholder="Optional"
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
                    min="0"
                    max="100"
                    value={brokeragePercent}
                    onChange={(e) => setBrokeragePercent(e.target.value)}
                    placeholder="Optional"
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
                    onChange={(e) => setBrokerageReceivedLakhs(e.target.value)}
                    placeholder="Optional"
                    className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)] tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="deal-payment-status"
                    className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
                  >
                    Payment Status
                  </label>
                  <select
                    id="deal-payment-status"
                    value={paymentStatusInput}
                    onChange={(e) =>
                      setPaymentStatusInput(e.target.value as '' | BrokeragePaymentStatus)
                    }
                    className="w-full h-9 text-xs rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2 text-[var(--color-ink)]"
                  >
                    <option value="">Not specified</option>
                    <option value="Pending">Pending</option>
                    <option value="Partially Received">Partially Received</option>
                    <option value="Received">Received</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--color-rule)]">
            <Button type="button" variant="secondary" onClick={() => setIsAddDealModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saving || !effectiveClientId}
            >
              {saving ? 'Saving…' : 'Save Deal'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
