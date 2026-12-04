import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCrm } from '../../context/CrmContext';
import { InterestBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  formatPhone,
  formatDisplayDate,
  getClientDisplayName,
  getLocalDateIso,
  hasClientName,
} from '../../utils/formatters';
import { buildWhatsAppUrl, getClientFollowUpMessage } from '../../utils/whatsapp';
import {
  Phone,
  MessageSquare,
  Eye,
  MapPin,
  AlertCircle,
  Check,
  CheckCircle2,
  ArrowRight,
  Plus,
} from 'lucide-react';
import type { Client, FollowUp } from '../../types/crm';

interface AttentionItem {
  client: Client;
  pendingFollowUp?: FollowUp;
  followUpDate: string;
  followUpTime?: string;
  isOverdue: boolean;
  isDueToday: boolean;
}

const INTEREST_RANK: Record<Client['interestLevel'], number> = {
  Hot: 0,
  Warm: 1,
  Cold: 2,
  'Not Interested': 3,
};

export const DailyPrioritySection: React.FC = () => {
  const { profile } = useAuth();
  const {
    clients,
    followUps,
    markFollowUpCompleted,
    setSelectedClientForModal,
    setInteractionModal,
    setActivePage,
    setClientInterestFilter,
    setClientPipelineFilter,
    setIsAddClientModalOpen,
  } = useCrm();

  const [todayStr] = useState(() => getLocalDateIso());
  const [showAllInline, setShowAllInline] = useState(false);

  const attentionItems = useMemo<AttentionItem[]>(() => {
    // Index earliest active follow-up per client
    const followUpByClient = new Map<string, FollowUp>();
    const activeFollowUps = followUps
      .filter((fu) => fu.status !== 'Completed')
      .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));

    activeFollowUps.forEach((fu) => {
      if (!followUpByClient.has(fu.clientId)) {
        followUpByClient.set(fu.clientId, fu);
      }
    });

    const list: AttentionItem[] = [];

    clients.forEach((client) => {
      if (client.interestLevel === 'Not Interested') return;

      const pendingFollowUp = followUpByClient.get(client.id);
      const followUpDate = pendingFollowUp?.scheduledDate || client.nextFollowUpDate || '';
      const followUpTime = pendingFollowUp?.dueTime;

      const isOverdue = Boolean(
        (pendingFollowUp &&
          (pendingFollowUp.status === 'Overdue' || pendingFollowUp.scheduledDate < todayStr)) ||
          (!pendingFollowUp && client.nextFollowUpDate && client.nextFollowUpDate < todayStr)
      );
      const isDueToday = !isOverdue && followUpDate === todayStr;

      const needsAttention =
        isOverdue || isDueToday || Boolean(pendingFollowUp) || Boolean(client.isPriority) || client.interestLevel === 'Hot';

      if (needsAttention) {
        list.push({
          client,
          pendingFollowUp,
          followUpDate,
          followUpTime,
          isOverdue,
          isDueToday,
        });
      }
    });

    return list.sort((a, b) => {
      if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
      if (a.isDueToday !== b.isDueToday) return a.isDueToday ? -1 : 1;
      const interestDiff =
        INTEREST_RANK[a.client.interestLevel] - INTEREST_RANK[b.client.interestLevel];
      if (interestDiff !== 0) return interestDiff;
      return (a.followUpDate || '9999-12-31').localeCompare(b.followUpDate || '9999-12-31');
    });
  }, [clients, followUps, todayStr]);

  const overdueCount = attentionItems.filter((item) => item.isOverdue).length;
  const displayedItems = showAllInline ? attentionItems : attentionItems.slice(0, 5);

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

  const handleViewAllClients = () => {
    setClientInterestFilter('All');
    setClientPipelineFilter('All');
    setActivePage('clients');
  };

  const formatFollowUpLabel = (item: AttentionItem) => {
    if (!item.followUpDate) return 'Not scheduled';
    const dateLabel = formatDisplayDate(item.followUpDate);
    return item.followUpTime ? `${dateLabel}, ${item.followUpTime}` : dateLabel;
  };

  return (
    <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] overflow-hidden">
      {/* Section Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--color-rule)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <h2 className="font-display text-[15px] sm:text-base font-semibold text-[var(--color-ink)] tracking-tight truncate">
            Needs Your Attention
          </h2>
          {overdueCount > 0 ? (
            <span className="px-2 py-0.5 rounded-[5px] text-xs font-medium bg-[var(--color-danger-soft)] text-[var(--color-danger)] border border-[var(--color-danger-border)] tabular-nums whitespace-nowrap">
              {overdueCount} overdue
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-[5px] text-xs font-medium bg-[var(--color-surface-subtle)] text-[var(--color-muted)] border border-[var(--color-rule)] tabular-nums whitespace-nowrap">
              {attentionItems.length}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleViewAllClients}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] whitespace-nowrap shrink-0 touch-hit"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Empty State */}
      {attentionItems.length === 0 ? (
        <div className="px-5 py-12 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              All priority clients are handled
            </p>
            <p className="text-xs text-[var(--color-muted)] max-w-sm mx-auto">
              No overdue follow-ups or hot leads pending right now.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setIsAddClientModalOpen(true)}
          >
            Add Client
          </Button>
        </div>
      ) : (
        <>
          {/* Desktop Table View (>= lg) */}
          <div className="hidden lg:block">
            <table className="w-full text-left border-collapse table-fixed">
              <thead>
                <tr className="bg-[var(--color-surface-subtle)] border-b border-[var(--color-rule)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  <th className="py-2.5 pl-4 pr-2 w-[23%]">Client</th>
                  <th className="py-2.5 px-2 w-[11%]">Interest</th>
                  <th className="py-2.5 px-2 w-[25%]">Requirement & Location</th>
                  <th className="py-2.5 px-2 w-[19%]">Next Follow-up</th>
                  <th className="py-2.5 pl-2 pr-4 text-right w-[22%]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {displayedItems.map((item) => {
                  const { client, pendingFollowUp, isOverdue, isDueToday } = item;
                  const displayName = getClientDisplayName(client);
                  const named = hasClientName(client);
                  return (
                    <tr
                      key={client.id}
                      className={`transition-colors duration-150 ${
                        isOverdue
                          ? 'bg-[var(--color-danger-soft)]/25 hover:bg-[var(--color-danger-soft)]/45'
                          : 'hover:bg-[var(--color-surface-subtle)]/70'
                      }`}
                    >
                      {/* Client & Phone */}
                      <td className="py-3 pl-4 pr-2 align-middle min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isOverdue && (
                            <span
                              title="Overdue follow-up"
                              className="w-2 h-2 rounded-full bg-[var(--color-danger)] shrink-0"
                            />
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedClientForModal(client)}
                            className="text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors text-left truncate"
                          >
                            {displayName}
                          </button>
                        </div>
                        <div className="text-xs text-[var(--color-muted)] tabular-nums mt-0.5 truncate">
                          {named ? formatPhone(client.phone) : 'Name not added'}
                        </div>
                      </td>

                      {/* Interest */}
                      <td className="py-3 px-2 align-middle">
                        <InterestBadge level={client.interestLevel} size="sm" compact />
                      </td>

                      {/* Requirement & Preferred Location */}
                      <td className="py-3 px-2 align-middle min-w-0">
                        <p
                          className="text-xs font-medium text-[var(--color-ink)] truncate"
                          title={client.requirement || undefined}
                        >
                          {client.requirement || 'Requirement not set'}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)] flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {client.preferredLocations.length > 0
                              ? client.preferredLocations.join(', ')
                              : 'Location not set'}
                          </span>
                        </p>
                      </td>

                      {/* Next Follow-up Date/Time + Overdue Pill + Quick Complete */}
                      <td className="py-3 px-2 align-middle min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="min-w-0">
                            <span
                              className={`block text-xs tabular-nums truncate ${
                                isOverdue
                                  ? 'font-semibold text-[var(--color-danger)]'
                                  : isDueToday
                                  ? 'font-semibold text-[var(--color-ink)]'
                                  : 'font-normal text-[var(--color-muted)]'
                              }`}
                            >
                              {formatFollowUpLabel(item)}
                            </span>
                            {isOverdue && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[var(--color-danger)]">
                                <AlertCircle className="w-2.5 h-2.5 shrink-0" />
                                Overdue
                              </span>
                            )}
                          </div>

                          {pendingFollowUp && (
                            <button
                              type="button"
                              onClick={() => markFollowUpCompleted(pendingFollowUp.id)}
                              title="Mark follow-up done"
                              aria-label={`Mark follow-up done for ${displayName}`}
                              className="p-1 rounded-md border border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-success)] hover:border-[var(--color-success-border)] hover:bg-[var(--color-success-soft)] transition-colors shrink-0 touch-hit"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Quick Actions */}
                      <td className="py-3 pl-2 pr-4 align-middle text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleCall(client)}
                            title={`Call ${displayName}`}
                            aria-label={`Call ${displayName}`}
                            className="h-8 px-2 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] hover:bg-[var(--color-accent-soft)] hover:border-[var(--color-accent-border)] text-xs font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                            <span>Call</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleWhatsApp(client)}
                            title={`WhatsApp ${displayName}`}
                            aria-label={`Message ${displayName} on WhatsApp`}
                            className="h-8 w-8 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-soft)]/50 hover:bg-[var(--color-success-soft)] text-[var(--color-success)] inline-flex items-center justify-center transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedClientForModal(client)}
                            title={`View ${displayName}'s profile`}
                            aria-label={`View profile for ${displayName}`}
                            className="h-8 w-8 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-muted)] hover:text-[var(--color-ink)] inline-flex items-center justify-center transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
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
            {displayedItems.map((item) => {
              const { client, pendingFollowUp, isOverdue, isDueToday } = item;
              const displayName = getClientDisplayName(client);
              const named = hasClientName(client);
              return (
                <div
                  key={client.id}
                  className={`px-4 py-3.5 space-y-2.5 ${
                    isOverdue ? 'bg-[var(--color-danger-soft)]/25' : ''
                  }`}
                >
                  {/* Top Line: Name + Overdue + Interest */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setSelectedClientForModal(client)}
                          className="text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)] text-left"
                        >
                          {displayName}
                        </button>
                        {isOverdue && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-[var(--color-danger-soft)] text-[var(--color-danger)] border border-[var(--color-danger-border)] whitespace-nowrap">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            Overdue
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-muted)] tabular-nums">
                        {named ? formatPhone(client.phone) : 'Name not added'}
                      </p>
                    </div>

                    <InterestBadge level={client.interestLevel} size="sm" compact />
                  </div>

                  {/* Middle Line: Requirement, Location & Next Follow-up */}
                  <div className="space-y-1 text-xs">
                    <p className="font-medium text-[var(--color-ink)]">
                      {client.requirement || 'Requirement not set'}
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

                      <div className="inline-flex items-center gap-1.5">
                        <span
                          className={`tabular-nums ${
                            isOverdue
                              ? 'font-semibold text-[var(--color-danger)]'
                              : isDueToday
                              ? 'font-medium text-[var(--color-ink)]'
                              : ''
                          }`}
                        >
                          Next: {formatFollowUpLabel(item)}
                        </span>
                        {pendingFollowUp && (
                          <button
                            type="button"
                            onClick={() => markFollowUpCompleted(pendingFollowUp.id)}
                            aria-label={`Mark follow-up done for ${displayName}`}
                            className="p-1 rounded border border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-success)] touch-hit"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Compact Action Row */}
                  <div className="grid grid-cols-3 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleCall(client)}
                      className="min-h-[38px] px-2.5 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] active:bg-[var(--color-surface-subtle)] text-xs font-medium text-[var(--color-ink)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap touch-hit"
                    >
                      <Phone className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                      <span>Call</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleWhatsApp(client)}
                      className="min-h-[38px] px-2.5 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-soft)]/50 active:bg-[var(--color-success-soft)] text-xs font-medium text-[var(--color-success)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap touch-hit"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedClientForModal(client)}
                      className="min-h-[38px] px-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface-subtle)] active:bg-[var(--color-surface-muted)] text-xs font-medium text-[var(--color-ink-2)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap touch-hit"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>Profile</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quiet Footer Toggle when > 5 items */}
          {attentionItems.length > 5 && (
            <div className="px-4 sm:px-5 py-2.5 border-t border-[var(--color-rule)] bg-[var(--color-surface-subtle)] flex items-center justify-between gap-3 text-xs">
              <span className="text-[var(--color-muted)] tabular-nums">
                Showing {displayedItems.length} of {attentionItems.length} priority clients
              </span>
              <button
                type="button"
                onClick={() => setShowAllInline((prev) => !prev)}
                className="font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] whitespace-nowrap touch-hit"
              >
                {showAllInline ? 'Show top 5' : `Show all (${attentionItems.length})`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
