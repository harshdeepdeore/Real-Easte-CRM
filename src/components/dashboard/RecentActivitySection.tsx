import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { formatRelativeTime } from '../../utils/formatters';
import {
  Activity as ActivityIcon,
  Phone,
  MessageSquare,
  UserPlus,
  Calendar,
  CheckCircle2,
  Briefcase,
  Clock,
} from 'lucide-react';
import type { ActivityType } from '../../types/crm';

export const RecentActivitySection: React.FC = () => {
  const { recentActivities, clients, setSelectedClientForModal } = useCrm();

  const latestActivities = recentActivities.slice(0, 5);

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'call':
        return <Phone className="w-3 h-3 text-[var(--color-accent)]" />;
      case 'whatsapp':
        return <MessageSquare className="w-3 h-3 text-[var(--color-success)]" />;
      case 'client_added':
        return <UserPlus className="w-3 h-3 text-[var(--color-ink-2)]" />;
      case 'meeting_scheduled':
        return <Calendar className="w-3 h-3 text-[var(--color-accent)]" />;
      case 'site_visit_completed':
        return <CheckCircle2 className="w-3 h-3 text-[var(--color-success)]" />;
      case 'deal_closed':
      case 'deal_created':
        return <Briefcase className="w-3 h-3 text-[var(--color-ink-2)]" />;
      case 'followup_completed':
        return <Clock className="w-3 h-3 text-[var(--color-ink-2)]" />;
      default:
        return <ActivityIcon className="w-3 h-3 text-[var(--color-muted)]" />;
    }
  };

  const handleClientClick = (clientId?: string | null) => {
    if (!clientId) return;
    const client = clients.find((c) => c.id === clientId);
    if (client) {
      setSelectedClientForModal(client);
    }
  };

  return (
    <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3 border-b border-[var(--color-rule)] flex items-center justify-between gap-2">
        <h2 className="font-display text-sm font-semibold text-[var(--color-ink)] tracking-tight">
          Recent Client Interactions
        </h2>
        <span className="text-xs text-[var(--color-muted)] tabular-nums">
          Latest {latestActivities.length}
        </span>
      </div>

      {/* Compact Quiet Timeline */}
      {latestActivities.length === 0 ? (
        <div className="px-4 py-8 text-center text-xs text-[var(--color-muted)]">
          No client interactions logged yet.
        </div>
      ) : (
        <ol className="px-4 sm:px-5 py-3.5 space-y-3.5">
          {latestActivities.map((act, index) => {
            const isLast = index === latestActivities.length - 1;
            const hasLinkedClient = Boolean(act.clientId && clients.some((c) => c.id === act.clientId));

            return (
              <li key={act.id} className="relative flex items-start gap-3">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[11px] top-6 bottom-[-14px] w-px bg-[var(--color-rule)]"
                  />
                )}

                <span className="w-6 h-6 rounded-full bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] flex items-center justify-center shrink-0 relative z-10 mt-0.5">
                  {getActivityIcon(act.type)}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-medium text-[var(--color-ink)] truncate">
                      {act.title}
                    </p>
                    <span className="text-[11px] text-[var(--color-muted)] tabular-nums whitespace-nowrap shrink-0">
                      {formatRelativeTime(act.timestamp)}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--color-muted)] mt-0.5 line-clamp-1">
                    {act.description}
                  </p>

                  {act.clientName && hasLinkedClient && (
                    <button
                      type="button"
                      onClick={() => handleClientClick(act.clientId)}
                      className="text-[11px] font-medium text-[var(--color-accent)] hover:underline mt-0.5"
                    >
                      {act.clientName}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};
