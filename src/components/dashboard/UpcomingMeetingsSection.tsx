import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCrm } from '../../context/CrmContext';
import { formatDisplayDate } from '../../utils/formatters';
import { buildWhatsAppUrl, getMeetingConfirmationMessage } from '../../utils/whatsapp';
import { CalendarDays, MapPin, Check, MessageSquare, ArrowRight } from 'lucide-react';
import type { Meeting } from '../../types/crm';

export const UpcomingMeetingsSection: React.FC = () => {
  const { profile } = useAuth();
  const {
    upcomingMeetings,
    updateMeetingStatus,
    setInteractionModal,
    clients,
    setActivePage,
    setMeetingsFilter,
  } = useCrm();

  const nextVisits = upcomingMeetings
    .filter((m) => m.status !== 'Completed' && m.status !== 'Cancelled')
    .slice(0, 3);

  const senderName = profile.agencyName || profile.brokerName || 'our office';

  const handleSendConfirmation = (meeting: Meeting) => {
    const message = getMeetingConfirmationMessage(
      meeting.clientName,
      meeting.propertyName,
      meeting.location,
      meeting.date,
      meeting.time,
      senderName
    );
    const url = buildWhatsAppUrl(meeting.clientPhone, message);
    window.open(url, '_blank');

    const client = clients.find((c) => c.id === meeting.clientId);
    if (client) {
      setInteractionModal({ client, type: 'WhatsApp' });
    }
  };

  return (
    <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--color-rule)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-display text-[15px] font-semibold text-[var(--color-ink)] tracking-tight truncate">
            Upcoming Site Visits
          </h2>
          {nextVisits.length > 0 && (
            <span className="px-2 py-0.5 rounded-[5px] text-xs font-medium bg-[var(--color-surface-subtle)] text-[var(--color-muted)] border border-[var(--color-rule)] tabular-nums">
              {nextVisits.length}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setMeetingsFilter('all');
            setActivePage('meetings');
          }}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] whitespace-nowrap shrink-0 touch-hit"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Empty State */}
      {nextVisits.length === 0 ? (
        <div className="px-5 py-8 text-center space-y-2.5">
          <CalendarDays className="w-5 h-5 text-[var(--color-muted)] mx-auto" />
          <p className="text-xs font-medium text-[var(--color-ink-2)]">
            No upcoming site visits scheduled
          </p>
          <button
            type="button"
            onClick={() => {
              setMeetingsFilter('all');
              setActivePage('meetings');
            }}
            className="text-xs font-medium text-[var(--color-accent)] hover:underline"
          >
            Schedule site visit
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-rule)]">
          {nextVisits.map((meeting) => {
            const isConfirmed = meeting.status === 'Confirmed';

            return (
              <div
                key={meeting.id}
                className="px-4 sm:px-5 py-3.5 hover:bg-[var(--color-surface-subtle)]/60 transition-colors space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--color-ink)] truncate">
                      {meeting.clientName}
                    </p>
                    <p className="text-xs text-[var(--color-ink-2)] truncate mt-0.5">
                      {meeting.propertyName}
                    </p>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-[5px] text-[11px] font-medium whitespace-nowrap shrink-0 border ${
                      isConfirmed
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success-border)]'
                        : 'bg-[var(--color-warn-soft)] text-[var(--color-warn)] border-[var(--color-warn-border)]'
                    }`}
                  >
                    {meeting.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs text-[var(--color-muted)] flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{meeting.location}</span>
                    </p>
                    <p className="text-xs font-medium text-[var(--color-ink)] tabular-nums">
                      {formatDisplayDate(meeting.date)} · {meeting.time}
                    </p>
                  </div>

                  {/* Compact Confirmation Action */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isConfirmed ? (
                      <button
                        type="button"
                        onClick={() => void updateMeetingStatus(meeting.id, 'Confirmed')}
                        className="h-8 px-2.5 rounded-lg border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] hover:bg-[var(--color-accent)] text-xs font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-ink)] inline-flex items-center gap-1 whitespace-nowrap transition-colors touch-hit"
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>Confirm</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void updateMeetingStatus(meeting.id, 'Completed')}
                        title="Mark visit completed"
                        className="h-8 px-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-subtle)] text-xs font-medium text-[var(--color-ink-2)] inline-flex items-center gap-1 whitespace-nowrap transition-colors touch-hit"
                      >
                        <Check className="w-3.5 h-3.5 text-[var(--color-success)] shrink-0" />
                        <span>Done</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleSendConfirmation(meeting)}
                      title="Send WhatsApp confirmation"
                      aria-label={`Send WhatsApp confirmation to ${meeting.clientName}`}
                      className="h-8 w-8 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-soft)]/50 hover:bg-[var(--color-success-soft)] text-[var(--color-success)] inline-flex items-center justify-center transition-colors touch-hit"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
