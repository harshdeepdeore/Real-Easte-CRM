import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import {
  formatDisplayDate,
  formatPhone,
  getClientDisplayName,
  getLocalDateIso,
} from '../utils/formatters';
import { buildWhatsAppUrl, getMeetingConfirmationMessage } from '../utils/whatsapp';
import { Plus, MapPin, MessageSquare, Check, X } from 'lucide-react';
import type { Meeting } from '../types/crm';

export const MeetingsPage: React.FC = () => {
  const { profile } = useAuth();
  const {
    meetings,
    clients,
    addMeeting,
    updateMeetingStatus,
    setInteractionModal,
    meetingsFilter,
    setMeetingsFilter,
  } = useCrm();

  const [todayStr] = useState(() => getLocalDateIso());
  const displayedMeetings =
    meetingsFilter === 'today'
      ? meetings.filter((m) => m.date === todayStr && m.status !== 'Cancelled')
      : meetings;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(todayStr);
  const [time, setTime] = useState('03:30 PM');
  const [type, setType] = useState<Meeting['type']>('Site Visit');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const effectiveClientId = selectedClientId || clients[0]?.id || '';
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
    <div className="space-y-5">
      {/* Compact Header Toolbar */}
      <div className="bg-[var(--color-surface)] p-4 rounded-lg border border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium text-[var(--color-ink-2)]">
            {displayedMeetings.length}{' '}
            {displayedMeetings.length === 1 ? 'appointment' : 'appointments'}
            {meetingsFilter === 'today' ? ' scheduled today' : ''}
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddModalOpen(true)}
        >
          Schedule Site Visit
        </Button>
      </div>

      {meetingsFilter === 'today' && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] text-xs text-[var(--color-ink)]">
          <span className="font-medium">
            Showing today’s scheduled site visits ({displayedMeetings.length})
          </span>
          <button
            type="button"
            onClick={() => setMeetingsFilter('all')}
            className="font-semibold text-[var(--color-accent)] hover:underline whitespace-nowrap"
          >
            Show all appointments
          </button>
        </div>
      )}

      {/* Appointments Table / Compact Rows */}
      <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] overflow-hidden">
        {displayedMeetings.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-2.5">
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              No site visits scheduled{meetingsFilter === 'today' ? ' for today' : ''}
            </p>
            <p className="text-xs text-[var(--color-muted)]">
              View all upcoming appointments or schedule a new site walkthrough.
            </p>
            {meetingsFilter === 'today' && (
              <Button variant="secondary" size="sm" onClick={() => setMeetingsFilter('all')}>
                Show All Appointments
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--color-surface-subtle)] border-b border-[var(--color-rule)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                    <th className="py-2.5 pl-5 pr-3">Client</th>
                    <th className="py-2.5 px-3">Property & Location</th>
                    <th className="py-2.5 px-3">Date & Time</th>
                    <th className="py-2.5 px-3">Type & Status</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)]">
                  {displayedMeetings.map((meeting) => (
                    <tr
                      key={meeting.id}
                      className="hover:bg-[var(--color-surface-subtle)]/70 transition-colors"
                    >
                      <td className="py-3 pl-5 pr-3 align-middle whitespace-nowrap">
                        <p className="text-sm font-semibold text-[var(--color-ink)]">
                          {meeting.clientName}
                        </p>
                        <p className="text-xs text-[var(--color-muted)] tabular-nums mt-0.5">
                          {formatPhone(meeting.clientPhone)}
                        </p>
                      </td>

                      <td className="py-3 px-3 align-middle max-w-xs">
                        <p className="text-xs font-semibold text-[var(--color-ink)]">
                          {meeting.propertyName}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{meeting.location}</span>
                        </p>
                        {meeting.notes && (
                          <p className="text-[11px] text-[var(--color-ink-2)] mt-1 line-clamp-1">
                            {meeting.notes}
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-3 align-middle whitespace-nowrap">
                        <span className="text-xs font-medium text-[var(--color-ink)] tabular-nums">
                          {formatDisplayDate(meeting.date)} · {meeting.time}
                        </span>
                      </td>

                      <td className="py-3 px-3 align-middle whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--color-ink-2)]">{meeting.type}</span>
                          <span
                            className={`px-2 py-0.5 rounded-[5px] text-[11px] font-medium border ${
                              meeting.status === 'Confirmed'
                                ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success-border)]'
                                : meeting.status === 'Completed'
                                ? 'bg-[var(--color-surface-subtle)] text-[var(--color-muted)] border-[var(--color-rule)]'
                                : meeting.status === 'Cancelled'
                                ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border-[var(--color-danger-border)]'
                                : 'bg-[var(--color-warn-soft)] text-[var(--color-warn)] border-[var(--color-warn-border)]'
                            }`}
                          >
                            {meeting.status}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 pl-3 pr-5 align-middle text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<MessageSquare className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                            onClick={() => handleSendConfirmation(meeting)}
                            className="text-[var(--color-success)] border-[var(--color-success-border)] bg-[var(--color-success-soft)]/40 hover:bg-[var(--color-success-soft)]"
                          >
                            Confirm WhatsApp
                          </Button>

                          {meeting.status !== 'Completed' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => updateMeetingStatus(meeting.id, 'Completed')}
                              leftIcon={<Check className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                            >
                              Done
                            </Button>
                          )}

                          {meeting.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => updateMeetingStatus(meeting.id, 'Cancelled')}
                              title="Cancel visit"
                              aria-label={`Cancel visit with ${meeting.clientName}`}
                              className="h-8 w-8 rounded-md border border-transparent text-[var(--color-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] inline-flex items-center justify-center transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Compact Rows */}
            <div className="lg:hidden divide-y divide-[var(--color-rule)]">
              {displayedMeetings.map((meeting) => (
                <div key={meeting.id} className="px-4 py-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-ink)]">
                        {meeting.clientName}
                      </p>
                      <p className="text-xs text-[var(--color-muted)] tabular-nums">
                        {formatPhone(meeting.clientPhone)}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-[5px] text-[11px] font-medium border ${
                        meeting.status === 'Confirmed'
                          ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success-border)]'
                          : meeting.status === 'Completed'
                          ? 'bg-[var(--color-surface-subtle)] text-[var(--color-muted)] border-[var(--color-rule)]'
                          : meeting.status === 'Cancelled'
                          ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border-[var(--color-danger-border)]'
                          : 'bg-[var(--color-warn-soft)] text-[var(--color-warn)] border-[var(--color-warn-border)]'
                      }`}
                    >
                      {meeting.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="font-medium text-[var(--color-ink)]">
                      {meeting.propertyName} · {meeting.type}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--color-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{meeting.location}</span>
                      </span>
                      <span className="font-medium text-[var(--color-ink)] tabular-nums">
                        {formatDisplayDate(meeting.date)} · {meeting.time}
                      </span>
                    </div>
                    {meeting.notes && (
                      <p className="text-[var(--color-ink-2)]">{meeting.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<MessageSquare className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                      onClick={() => handleSendConfirmation(meeting)}
                      className="text-[var(--color-success)] border-[var(--color-success-border)]"
                    >
                      WhatsApp Confirm
                    </Button>
                    {meeting.status !== 'Completed' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => updateMeetingStatus(meeting.id, 'Completed')}
                        leftIcon={<Check className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                      >
                        Done
                      </Button>
                    )}
                    {meeting.status !== 'Cancelled' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => updateMeetingStatus(meeting.id, 'Cancelled')}
                        className="text-[var(--color-muted)] hover:text-[var(--color-danger)]"
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add Site Visit Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Site Visit"
        subtitle="Book a property inspection or builder meeting"
        maxWidth="md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (saving || !effectiveClientId) return;
            setSaving(true);
            await addMeeting({
              clientId: effectiveClientId,
              propertyName,
              location,
              date,
              time,
              type,
              notes,
            });
            setSaving(false);
            setPropertyName('');
            setLocation('');
            setNotes('');
            setIsAddModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="meeting-client"
              className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
            >
              Client
            </label>
            <select
              id="meeting-client"
              value={effectiveClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
            >
              {clients.length === 0 ? (
                <option value="">Add a client first</option>
              ) : (
                clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getClientDisplayName(c)} ({c.phone})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="meeting-property"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Property / Project
              </label>
              <input
                id="meeting-property"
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
                htmlFor="meeting-location"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Location
              </label>
              <input
                id="meeting-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Baner, Pune"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="meeting-date"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Date
              </label>
              <input
                id="meeting-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor="meeting-time"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Time
              </label>
              <input
                id="meeting-time"
                type="text"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor="meeting-type"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Type
              </label>
              <select
                id="meeting-type"
                value={type}
                onChange={(e) => setType(e.target.value as Meeting['type'])}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)]"
              >
                <option value="Site Visit">Site Visit</option>
                <option value="Builder Meeting">Builder Meeting</option>
                <option value="Documentation">Documentation</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="meeting-notes"
              className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
            >
              Notes (Optional)
            </label>
            <textarea
              id="meeting-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sample flat tour, clubhouse inspection…"
              className="w-full text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 py-2 text-[var(--color-ink)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--color-rule)]">
            <Button type="button" variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saving || !effectiveClientId}
            >
              {saving ? 'Saving…' : 'Schedule Visit'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
