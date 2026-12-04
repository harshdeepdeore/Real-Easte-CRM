import React, { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { Button } from '../ui/Button';
import { formatDisplayDate } from '../../utils/formatters';
import { Clock, AlertCircle, CheckCircle2, Phone, MessageSquare, ArrowRight } from 'lucide-react';
import { buildWhatsAppUrl, getClientFollowUpMessage } from '../../utils/whatsapp';

export const FollowUpsSection: React.FC = () => {
  const {
    todayFollowUps,
    overdueFollowUps,
    markFollowUpCompleted,
    clients,
    setInteractionModal,
    setActivePage,
  } = useCrm();

  const [activeTab, setActiveTab] = useState<'all' | 'today' | 'overdue'>('all');

  const allFollowUps = [...overdueFollowUps, ...todayFollowUps];
  const displayedFollowUps =
    activeTab === 'today'
      ? todayFollowUps
      : activeTab === 'overdue'
      ? overdueFollowUps
      : allFollowUps;

  const handleCall = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    window.open(`tel:${client.phone}`, '_self');
    setInteractionModal({ client, type: 'Call' });
  };

  const handleWhatsApp = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    const text = getClientFollowUpMessage(
      client.name,
      'Prime Realty Partners',
      client.requirement,
      client.preferredLocations[0] || 'Pune'
    );
    const url = buildWhatsAppUrl(client.phone, text);
    window.open(url, '_blank');
    setInteractionModal({ client, type: 'WhatsApp' });
  };

  return (
    <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] shadow-subtle p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--color-rule)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-[var(--color-warn-soft)] text-[var(--color-warn)] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--color-ink)] tracking-tight flex items-center gap-2">
              Actionable Follow-ups
              <span className="text-xs px-2 py-0.5 rounded-[5px] bg-[var(--color-surface-subtle)] text-[var(--color-ink-2)] font-semibold tabular-nums">
                {allFollowUps.length} pending
              </span>
            </h3>
            <p className="text-xs text-[var(--color-muted)]">
              Track overdue client touchpoints and calls scheduled for today
            </p>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1 bg-[var(--color-surface-subtle)] p-1 rounded-md text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-1 rounded transition-colors font-medium ${
              activeTab === 'all'
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
            }`}
          >
            All ({allFollowUps.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('overdue')}
            className={`px-2.5 py-1 rounded transition-colors font-medium ${
              activeTab === 'overdue'
                ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] font-semibold shadow-sm'
                : 'text-[var(--color-danger)] hover:opacity-80'
            }`}
          >
            Overdue ({overdueFollowUps.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className={`px-2.5 py-1 rounded transition-colors font-medium ${
              activeTab === 'today'
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)]'
            }`}
          >
            Today ({todayFollowUps.length})
          </button>
        </div>
      </div>

      {/* List */}
      {displayedFollowUps.length === 0 ? (
        <div className="py-8 text-center text-[var(--color-muted)] text-xs">
          No follow-ups in this category. You're completely up to date!
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayedFollowUps.map((fu) => {
            const isOverdue = fu.status === 'Overdue' || overdueFollowUps.some((o) => o.id === fu.id);

            return (
              <div
                key={fu.id}
                className={`p-3 rounded-lg border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isOverdue
                    ? 'border-[var(--color-danger-rule)] bg-[var(--color-danger-soft)]'
                    : 'border-[var(--color-rule)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-subtle)]'
                }`}
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-[var(--color-ink)]">
                      {fu.clientName}
                    </span>
                    <span className="text-xs text-[var(--color-muted)] tabular-nums">
                      {fu.clientPhone}
                    </span>
                    {isOverdue ? (
                      <span className="text-[11px] px-2 py-0.5 rounded-[5px] bg-[var(--color-danger-soft)] text-[var(--color-danger)] border border-[var(--color-danger-rule)] font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Overdue ({formatDisplayDate(fu.scheduledDate)})
                      </span>
                    ) : (
                      <span className="text-[11px] px-2 py-0.5 rounded-[5px] bg-[var(--color-warn-soft)] text-[var(--color-warn)] font-medium">
                        Today at {fu.dueTime}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[var(--color-ink-2)] font-medium">
                    {fu.note}
                  </p>
                  <p className="text-[11px] text-[var(--color-muted)]">
                    Requirement: {fu.propertyRequirement}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleCall(fu.clientId)}
                    title="Quick Call"
                    className="p-1.5 rounded-md border border-[var(--color-rule)] text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWhatsApp(fu.clientId)}
                    title="Send WhatsApp Follow-up"
                    className="p-1.5 rounded-md border border-[var(--color-rule)] text-[var(--color-success)] hover:bg-[var(--color-success-soft)] transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => markFollowUpCompleted(fu.id)}
                    leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                    className="text-xs"
                  >
                    Done
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer link to dedicated FollowUpsPage */}
      <div className="mt-3 pt-3 border-t border-[var(--color-rule)] flex justify-end">
        <button
          type="button"
          onClick={() => setActivePage('follow-ups')}
          className="text-xs text-[var(--color-accent)] hover:underline font-medium flex items-center gap-1"
        >
          <span>View full follow-ups calendar</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
