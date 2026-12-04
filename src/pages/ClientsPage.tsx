import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { InterestBadge } from '../components/ui/Badge';
import {
  formatPhone,
  formatDisplayDate,
  getClientDisplayName,
  getLocalDateIso,
  hasClientName,
} from '../utils/formatters';
import { buildWhatsAppUrl, getClientFollowUpMessage } from '../utils/whatsapp';
import {
  Search,
  Plus,
  Phone,
  MessageSquare,
  Eye,
  MapPin,
  X,
} from 'lucide-react';
import type { InterestLevel, Client } from '../types/crm';

export const ClientsPage: React.FC = () => {
  const { profile } = useAuth();
  const {
    filteredClients,
    clientInterestFilter,
    setClientInterestFilter,
    setClientPipelineFilter,
    searchQuery,
    setSearchQuery,
    setIsAddClientModalOpen,
    setSelectedClientForModal,
    setInteractionModal,
  } = useCrm();

  const [todayStr] = useState(() => getLocalDateIso());

  const interestFilters: ('All' | InterestLevel)[] = [
    'All',
    'Hot',
    'Warm',
    'Cold',
    'Not Interested',
  ];

  const handleCall = (client: Client) => {
    window.open(`tel:${client.phone}`, '_self');
    setInteractionModal({ client, type: 'Call' });
  };

  const handleWhatsApp = (client: Client) => {
    const sender = profile.agencyName || profile.brokerName || 'our office';
    const text = getClientFollowUpMessage(
      client.name,
      sender,
      client.requirement,
      client.preferredLocations[0] || ''
    );
    const url = buildWhatsAppUrl(client.phone, text);
    window.open(url, '_blank');
    setInteractionModal({ client, type: 'WhatsApp' });
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar: Search, Interest Filter, Add Client */}
      <div className="bg-[var(--color-surface)] p-4 rounded-lg border border-[var(--color-rule)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--color-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or phone number…"
              aria-label="Search clients by name or phone number"
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface-subtle)] pl-9 pr-8 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:bg-[var(--color-surface)] focus:outline focus:outline-2 focus:outline-[var(--color-focus)] focus:outline-offset-1"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs text-[var(--color-muted)] tabular-nums whitespace-nowrap">
              {filteredClients.length} {filteredClients.length === 1 ? 'client' : 'clients'}
            </span>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsAddClientModalOpen(true)}
            >
              Add Client
            </Button>
          </div>
        </div>

        {/* Simple Interest Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--color-rule)]">
          {interestFilters.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setClientInterestFilter(lvl)}
              className={`text-xs px-3 py-1 rounded-md transition-colors whitespace-nowrap ${
                clientInterestFilter === lvl
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border border-[var(--color-accent-border)] font-semibold'
                  : 'bg-[var(--color-surface-subtle)] text-[var(--color-ink-2)] border border-transparent hover:bg-[var(--color-surface-muted)] font-medium'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredClients.length === 0 ? (
        <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] px-6 py-12 text-center space-y-3">
          <p className="text-sm font-semibold text-[var(--color-ink)]">
            No matching clients found
          </p>
          <p className="text-xs text-[var(--color-muted)] max-w-sm mx-auto">
            Try a different name, phone number, or reset your interest filter.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setClientInterestFilter('All');
                setClientPipelineFilter('All');
              }}
            >
              Clear filters
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsAddClientModalOpen(true)}
            >
              Add Client
            </Button>
          </div>
        </div>
      ) : (
        <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] overflow-hidden">
          {/* Desktop Table (>= lg): Strictly Name, Phone, Interest, Requirement, Location, Next Follow-up, Actions */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--color-surface-subtle)] border-b border-[var(--color-rule)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  <th className="py-2.5 pl-5 pr-3">Name</th>
                  <th className="py-2.5 px-3">Phone</th>
                  <th className="py-2.5 px-3">Interest</th>
                  <th className="py-2.5 px-3">Requirement</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3">Next Follow-up</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {filteredClients.map((client) => {
                  const named = hasClientName(client);
                  const displayName = getClientDisplayName(client);
                  const isOverdue = Boolean(
                    client.nextFollowUpDate && client.nextFollowUpDate < todayStr
                  );

                  return (
                    <tr
                      key={client.id}
                      className="hover:bg-[var(--color-surface-subtle)]/70 transition-colors"
                    >
                      <td className="py-3 pl-5 pr-3 align-middle">
                        <button
                          type="button"
                          onClick={() => setSelectedClientForModal(client)}
                          className="text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)] text-left transition-colors"
                        >
                          {displayName}
                        </button>
                        {!named && (
                          <p className="text-[11px] text-[var(--color-muted)]">Name not added</p>
                        )}
                      </td>

                      <td className="py-3 px-3 align-middle text-xs text-[var(--color-ink-2)] tabular-nums whitespace-nowrap">
                        {formatPhone(client.phone)}
                      </td>

                      <td className="py-3 px-3 align-middle">
                        <InterestBadge level={client.interestLevel} size="sm" compact />
                      </td>

                      <td className="py-3 px-3 align-middle max-w-[220px]">
                        <p
                          className="text-xs font-medium text-[var(--color-ink)] truncate"
                          title={client.requirement || undefined}
                        >
                          {client.requirement || '—'}
                        </p>
                      </td>

                      <td className="py-3 px-3 align-middle max-w-[180px]">
                        <p className="text-xs text-[var(--color-muted)] truncate">
                          {client.preferredLocations.length > 0
                            ? client.preferredLocations.join(', ')
                            : '—'}
                        </p>
                      </td>

                      <td className="py-3 px-3 align-middle whitespace-nowrap">
                        <span
                          className={`text-xs tabular-nums ${
                            isOverdue
                              ? 'font-semibold text-[var(--color-danger)]'
                              : 'text-[var(--color-ink-2)]'
                          }`}
                        >
                          {client.nextFollowUpDate
                            ? formatDisplayDate(client.nextFollowUpDate)
                            : '—'}
                        </span>
                      </td>

                      <td className="py-3 pl-3 pr-5 align-middle text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCall(client)}
                            title={`Call ${displayName}`}
                            className="h-8 px-2.5 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] hover:bg-[var(--color-accent-soft)] hover:border-[var(--color-accent-border)] text-xs font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                            <span>Call</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleWhatsApp(client)}
                            title={`WhatsApp ${displayName}`}
                            className="h-8 px-2.5 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-soft)]/50 hover:bg-[var(--color-success-soft)] text-xs font-medium text-[var(--color-success)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                            <span>WhatsApp</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedClientForModal(client)}
                            className="h-8 px-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-subtle)] text-xs font-medium text-[var(--color-ink-2)] hover:text-[var(--color-ink)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5 shrink-0" />
                            <span>Profile</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Compact Rows (< lg) */}
          <div className="lg:hidden divide-y divide-[var(--color-rule)]">
            {filteredClients.map((client) => {
              const named = hasClientName(client);
              const displayName = getClientDisplayName(client);
              const isOverdue = Boolean(
                client.nextFollowUpDate && client.nextFollowUpDate < todayStr
              );

              return (
                <div key={client.id} className="px-4 py-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedClientForModal(client)}
                        className="text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)] text-left"
                      >
                        {displayName}
                      </button>
                      <p className="text-xs text-[var(--color-muted)] tabular-nums mt-0.5">
                        {named ? formatPhone(client.phone) : 'Name not added yet'}
                      </p>
                    </div>
                    <InterestBadge level={client.interestLevel} size="sm" compact />
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="font-medium text-[var(--color-ink)]">
                      {client.requirement || 'Requirement not specified'}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[var(--color-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>
                          {client.preferredLocations.length > 0
                            ? client.preferredLocations.join(', ')
                            : 'Location not set'}
                        </span>
                      </span>
                      <span
                        className={`tabular-nums ${
                          isOverdue ? 'font-semibold text-[var(--color-danger)]' : ''
                        }`}
                      >
                        {client.nextFollowUpDate
                          ? `Next: ${formatDisplayDate(client.nextFollowUpDate)}`
                          : 'No follow-up'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleCall(client)}
                      className="min-h-[38px] px-2.5 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] text-xs font-medium text-[var(--color-ink)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap touch-hit"
                    >
                      <Phone className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                      <span>Call</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleWhatsApp(client)}
                      className="min-h-[38px] px-2.5 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-soft)]/50 text-xs font-medium text-[var(--color-success)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap touch-hit"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedClientForModal(client)}
                      className="min-h-[38px] px-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface-subtle)] text-xs font-medium text-[var(--color-ink-2)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap touch-hit"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>Profile</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
