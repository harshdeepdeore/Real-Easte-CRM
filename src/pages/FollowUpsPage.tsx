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
import { buildWhatsAppUrl, getClientFollowUpMessage } from '../utils/whatsapp';
import {
  Plus,
  Phone,
  MessageSquare,
  Check,
  AlertCircle,
} from 'lucide-react';

export const FollowUpsPage: React.FC = () => {
  const { profile } = useAuth();
  const {
    followUps,
    clients,
    markFollowUpCompleted,
    addFollowUp,
    setInteractionModal,
    followUpFilterTab: activeTab,
    setFollowUpFilterTab: setActiveTab,
  } = useCrm();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state for new follow up
  const [selectedClientId, setSelectedClientId] = useState('');
  const [todayStr] = useState(() => getLocalDateIso());
  const [newDate, setNewDate] = useState(todayStr);
  const [newTime, setNewTime] = useState('02:00 PM');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [newNote, setNewNote] = useState('');
  const [saving, setSaving] = useState(false);

  const effectiveClientId = selectedClientId || clients[0]?.id || '';

  const overdueList = followUps.filter(
    (f) => f.status !== 'Completed' && (f.scheduledDate < todayStr || f.status === 'Overdue')
  );
  const todayList = followUps.filter(
    (f) => f.status !== 'Completed' && f.scheduledDate === todayStr && f.status !== 'Overdue'
  );
  const upcomingList = followUps.filter(
    (f) => f.status !== 'Completed' && f.scheduledDate > todayStr
  );
  const completedList = followUps.filter((f) => f.status === 'Completed');
  const allOpenList = followUps.filter((f) => f.status !== 'Completed');

  const displayedList = {
    all: allOpenList,
    overdue: overdueList,
    today: todayList,
    upcoming: upcomingList,
    completed: completedList,
  }[activeTab];

  const tabs = [
    { id: 'today' as const, label: 'Due Today', count: todayList.length },
    { id: 'overdue' as const, label: 'Overdue', count: overdueList.length, urgent: overdueList.length > 0 },
    { id: 'upcoming' as const, label: 'Upcoming', count: upcomingList.length },
    { id: 'all' as const, label: 'All Open', count: allOpenList.length },
    { id: 'completed' as const, label: 'Completed', count: completedList.length },
  ];

  const handleCreateFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const client = clients.find((c) => c.id === effectiveClientId);
    if (!client) return;

    setSaving(true);
    await addFollowUp({
      clientId: client.id,
      clientName: getClientDisplayName(client),
      clientPhone: client.phone,
      scheduledDate: newDate,
      dueTime: newTime,
      priority: newPriority,
      note: newNote.trim() || 'Scheduled follow-up call',
      propertyRequirement: client.requirement || 'Not specified',
    });
    setSaving(false);

    setIsAddModalOpen(false);
    setNewNote('');
  };

  const handleCall = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    window.open(`tel:${client.phone}`, '_self');
    setInteractionModal({ client, type: 'Call' });
  };

  const handleWhatsApp = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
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
      {/* Toolbar & Segmented Tabs */}
      <div className="bg-[var(--color-surface)] p-4 rounded-lg border border-[var(--color-rule)] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Follow-up views">
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors border ${
                  isSelected
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent-border)] font-semibold'
                    : 'bg-[var(--color-surface-subtle)] text-[var(--color-ink-2)] border-transparent hover:bg-[var(--color-surface-muted)]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums px-1.5 py-0.5 rounded text-[11px] leading-none ${
                    tab.urgent && !isSelected
                      ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] font-semibold'
                      : isSelected
                      ? 'bg-[var(--color-surface)] text-[var(--color-accent)]'
                      : 'text-[var(--color-muted)]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddModalOpen(true)}
        >
          Add Follow-up
        </Button>
      </div>

      {/* Follow-ups Table / Compact Rows */}
      <div className="bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] overflow-hidden">
        {displayedList.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-2">
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              No follow-ups in this view
            </p>
            <p className="text-xs text-[var(--color-muted)]">
              Schedule a new follow-up or switch tabs to review other reminders.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--color-surface-subtle)] border-b border-[var(--color-rule)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                    <th className="py-2.5 pl-5 pr-3">Client</th>
                    <th className="py-2.5 px-3">Due</th>
                    <th className="py-2.5 px-3">Priority</th>
                    <th className="py-2.5 px-3">Note & Requirement</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)]">
                  {displayedList.map((fu) => {
                    const isOverdue =
                      fu.status === 'Overdue' || (fu.status !== 'Completed' && fu.scheduledDate < todayStr);
                    const isCompleted = fu.status === 'Completed';

                    return (
                      <tr
                        key={fu.id}
                        className={`transition-colors ${
                          isOverdue
                            ? 'bg-[var(--color-danger-soft)]/25'
                            : isCompleted
                            ? 'opacity-70'
                            : 'hover:bg-[var(--color-surface-subtle)]/70'
                        }`}
                      >
                        <td className="py-3 pl-5 pr-3 align-middle whitespace-nowrap">
                          <p className="text-sm font-semibold text-[var(--color-ink)]">
                            {fu.clientName}
                          </p>
                          <p className="text-xs text-[var(--color-muted)] tabular-nums mt-0.5">
                            {formatPhone(fu.clientPhone)}
                          </p>
                        </td>

                        <td className="py-3 px-3 align-middle whitespace-nowrap">
                          {isCompleted ? (
                            <span className="text-xs font-medium text-[var(--color-success)]">
                              Completed
                            </span>
                          ) : isOverdue ? (
                            <div>
                              <span className="text-xs font-semibold text-[var(--color-danger)] tabular-nums block">
                                {formatDisplayDate(fu.scheduledDate)} · {fu.dueTime}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-danger)]">
                                <AlertCircle className="w-3 h-3" /> Overdue
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-[var(--color-ink)] tabular-nums">
                              {formatDisplayDate(fu.scheduledDate)} · {fu.dueTime}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 align-middle whitespace-nowrap">
                          <span
                            className={`text-xs font-medium ${
                              fu.priority === 'High'
                                ? 'text-[var(--color-danger)]'
                                : fu.priority === 'Medium'
                                ? 'text-[var(--color-warn)]'
                                : 'text-[var(--color-muted)]'
                            }`}
                          >
                            {fu.priority}
                          </span>
                        </td>

                        <td className="py-3 px-3 align-middle max-w-md">
                          <p className="text-xs font-medium text-[var(--color-ink)]">{fu.note}</p>
                          <p className="text-[11px] text-[var(--color-muted)] mt-0.5">
                            {fu.propertyRequirement}
                          </p>
                        </td>

                        <td className="py-3 pl-3 pr-5 align-middle text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              leftIcon={<Phone className="w-3.5 h-3.5 text-[var(--color-accent)]" />}
                              onClick={() => handleCall(fu.clientId)}
                            >
                              Call
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              leftIcon={<MessageSquare className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                              onClick={() => handleWhatsApp(fu.clientId)}
                              className="text-[var(--color-success)] border-[var(--color-success-border)] bg-[var(--color-success-soft)]/40 hover:bg-[var(--color-success-soft)]"
                            >
                              WhatsApp
                            </Button>
                            {!isCompleted && (
                              <Button
                                variant="ghost"
                                size="sm"
                                leftIcon={<Check className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                                onClick={() => markFollowUpCompleted(fu.id)}
                              >
                                Done
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Compact Rows */}
            <div className="lg:hidden divide-y divide-[var(--color-rule)]">
              {displayedList.map((fu) => {
                const isOverdue =
                  fu.status === 'Overdue' || (fu.status !== 'Completed' && fu.scheduledDate < todayStr);
                const isCompleted = fu.status === 'Completed';

                return (
                  <div
                    key={fu.id}
                    className={`px-4 py-3.5 space-y-2.5 ${
                      isOverdue ? 'bg-[var(--color-danger-soft)]/25' : isCompleted ? 'opacity-70' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[var(--color-ink)]">
                          {fu.clientName}
                        </p>
                        <p className="text-xs text-[var(--color-muted)] tabular-nums">
                          {formatPhone(fu.clientPhone)}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-medium tabular-nums ${
                          isCompleted
                            ? 'text-[var(--color-success)]'
                            : isOverdue
                            ? 'text-[var(--color-danger)] font-semibold'
                            : 'text-[var(--color-ink-2)]'
                        }`}
                      >
                        {isCompleted
                          ? 'Completed'
                          : `${formatDisplayDate(fu.scheduledDate)} · ${fu.dueTime}`}
                      </span>
                    </div>

                    <div className="space-y-0.5 text-xs">
                      <p className="font-medium text-[var(--color-ink)]">{fu.note}</p>
                      <p className="text-[var(--color-muted)]">{fu.propertyRequirement}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Phone className="w-3.5 h-3.5 text-[var(--color-accent)]" />}
                        onClick={() => handleCall(fu.clientId)}
                      >
                        Call
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<MessageSquare className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                        onClick={() => handleWhatsApp(fu.clientId)}
                        className="text-[var(--color-success)] border-[var(--color-success-border)]"
                      >
                        WhatsApp
                      </Button>
                      {!isCompleted && (
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Check className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                          onClick={() => markFollowUpCompleted(fu.id)}
                        >
                          Mark Done
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Add Follow-Up Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Follow-up"
        subtitle="Set a reminder call or WhatsApp follow-up"
        maxWidth="md"
      >
        <form onSubmit={handleCreateFollowUp} className="space-y-4">
          <div>
            <label
              htmlFor="followup-client"
              className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
            >
              Client
            </label>
            <select
              id="followup-client"
              value={effectiveClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
            >
              {clients.length === 0 ? (
                <option value="">Add a client first</option>
              ) : (
                clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getClientDisplayName(c)}{c.requirement ? ` (${c.requirement})` : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="followup-date"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Date
              </label>
              <input
                id="followup-date"
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor="followup-time"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Time
              </label>
              <input
                id="followup-time"
                type="text"
                required
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="11:30 AM"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="followup-priority"
              className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
            >
              Priority
            </label>
            <select
              id="followup-priority"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as 'High' | 'Medium' | 'Low')}
              className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="followup-note"
              className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
            >
              Note
            </label>
            <textarea
              id="followup-note"
              required
              rows={2}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="e.g. Call to confirm revised builder quote"
              className="w-full text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 py-2 text-[var(--color-ink)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--color-rule)]">
            <Button type="button" variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving || !effectiveClientId}>
              {saving ? 'Scheduling…' : 'Schedule Follow-up'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
