import React, { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { VoiceNoteInput } from '../ui/VoiceNoteInput';
import {
  formatPhone,
  getClientDisplayName,
  getLocalDateIso,
  getOffsetLocalDateIso,
} from '../../utils/formatters';
import type {
  Client,
  InteractionOutcome,
  InteractionType,
  PipelineStage,
} from '../../types/crm';
import { PIPELINE_STAGES } from '../../data/mockData';
import { Phone, MessageSquare, Calendar, Clock } from 'lucide-react';

const OUTCOMES: InteractionOutcome[] = [
  'Connected',
  'Busy / No Answer',
  'Call Back Requested',
  'Details Shared',
  'Site Visit Scheduled',
  'Not Interested',
];

const LogInteractionForm: React.FC<{
  client: Client;
  initialType: InteractionType;
  onClose: () => void;
}> = ({ client, initialType, onClose }) => {
  const { logManualInteraction, updateClient } = useCrm();

  const [channel, setChannel] = useState<InteractionType>(initialType);
  const [outcome, setOutcome] = useState<InteractionOutcome>(
    initialType === 'WhatsApp' ? 'Details Shared' : 'Connected'
  );
  const [notes, setNotes] = useState('');
  const [scheduleMode, setScheduleMode] = useState<'none' | 'today' | 'tomorrow' | 'custom'>('none');
  const [followUpDate, setFollowUpDate] = useState(() => getOffsetLocalDateIso(1));
  const [followUpTime, setFollowUpTime] = useState('11:00 AM');
  const [pipelineStage, setPipelineStage] = useState<PipelineStage>(client.pipelineStage);
  const [saving, setSaving] = useState(false);

  const displayName = getClientDisplayName(client);

  const handleScheduleSelect = (mode: 'none' | 'today' | 'tomorrow' | 'custom') => {
    setScheduleMode(mode);
    if (mode === 'today') {
      setFollowUpDate(getLocalDateIso());
    } else if (mode === 'tomorrow') {
      setFollowUpDate(getOffsetLocalDateIso(1));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const shouldSchedule = scheduleMode !== 'none' && Boolean(followUpDate);

    setSaving(true);
    await logManualInteraction({
      clientId: client.id,
      clientName: displayName,
      type: channel,
      outcome,
      notes: notes.trim(),
      followUpDate: shouldSchedule ? followUpDate : null,
      followUpTime: shouldSchedule ? followUpTime : null,
    });

    if (pipelineStage !== client.pipelineStage) {
      await updateClient(client.id, { pipelineStage });
    }
    setSaving(false);

    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Client Quick Strip & Channel Switch */}
      <div className="p-3 rounded-lg bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--color-ink)] truncate">{displayName}</p>
          <p className="text-xs text-[var(--color-muted)] tabular-nums truncate">
            {formatPhone(client.phone)}
            {client.requirement ? ` · ${client.requirement}` : ''}
          </p>
        </div>

        <div className="inline-flex items-center bg-[var(--color-surface)] p-0.5 rounded-lg border border-[var(--color-rule)] shrink-0">
          <button
            type="button"
            onClick={() => setChannel('Call')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 transition-colors ${
              channel === 'Call'
                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <Phone className="w-3 h-3" />
            <span>Call</span>
          </button>
          <button
            type="button"
            onClick={() => setChannel('WhatsApp')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 transition-colors ${
              channel === 'WhatsApp'
                ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <MessageSquare className="w-3 h-3" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>

      {/* 1-Tap Outcomes */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-[var(--color-ink-2)]">
          What happened?
        </span>
        <div className="grid grid-cols-2 gap-2">
          {OUTCOMES.map((item) => {
            const isSelected = outcome === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setOutcome(item)}
                aria-pressed={isSelected}
                className={`min-h-[38px] px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors ${
                  isSelected
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent-border)] font-semibold'
                    : 'bg-[var(--color-surface)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:bg-[var(--color-surface-subtle)]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Notes with Voice Input */}
      <VoiceNoteInput
        id="log-activity-notes"
        label="Notes (Optional)"
        value={notes}
        onChange={setNotes}
        placeholder="Key points discussed, next steps…"
        rows={2}
      />

      {/* Optional Next Follow-up */}
      <div className="space-y-2 pt-2 border-t border-[var(--color-rule)]">
        <span className="block text-xs font-medium text-[var(--color-ink-2)]">
          Next Follow-up (Optional)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'none', label: 'None' },
              { id: 'today', label: 'Today' },
              { id: 'tomorrow', label: 'Tomorrow' },
              { id: 'custom', label: 'Pick date' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleScheduleSelect(opt.id)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                scheduleMode === opt.id
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent-border)] font-semibold'
                  : 'bg-[var(--color-surface)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:bg-[var(--color-surface-subtle)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {scheduleMode !== 'none' && (
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div>
              <label
                htmlFor="log-followup-date"
                className="block text-[11px] text-[var(--color-muted)] mb-1 flex items-center gap-1"
              >
                <Calendar className="w-3 h-3" /> Date
              </label>
              <input
                id="log-followup-date"
                type="date"
                value={followUpDate}
                onChange={(e) => {
                  setFollowUpDate(e.target.value);
                  setScheduleMode('custom');
                }}
                className="w-full h-9 text-xs rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="log-followup-time"
                className="block text-[11px] text-[var(--color-muted)] mb-1 flex items-center gap-1"
              >
                <Clock className="w-3 h-3" /> Time
              </label>
              <input
                id="log-followup-time"
                type="text"
                value={followUpTime}
                onChange={(e) => setFollowUpTime(e.target.value)}
                placeholder="11:00 AM"
                className="w-full h-9 text-xs rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)] tabular-nums"
              />
            </div>
          </div>
        )}
      </div>

      {/* Optional Pipeline Stage */}
      <div>
        <label
          htmlFor="log-pipeline-stage"
          className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
        >
          Pipeline Stage (Optional)
        </label>
        <select
          id="log-pipeline-stage"
          value={pipelineStage}
          onChange={(e) => setPipelineStage(e.target.value as PipelineStage)}
          className="w-full h-9 text-xs rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)]"
        >
          {PIPELINE_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {stage} {stage === client.pipelineStage ? '(Current)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Explicit Confirmation Actions */}
      <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--color-rule)]">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Activity'}
        </Button>
      </div>
    </form>
  );
};

export const LogInteractionModal: React.FC = () => {
  const { interactionModal, setInteractionModal } = useCrm();

  if (!interactionModal) return null;

  return (
    <Modal
      isOpen={Boolean(interactionModal)}
      onClose={() => setInteractionModal(null)}
      title="Log Activity"
      subtitle="Save interaction details to client timeline"
      maxWidth="md"
    >
      <LogInteractionForm
        key={`${interactionModal.client.id}-${interactionModal.type}`}
        client={interactionModal.client}
        initialType={interactionModal.type}
        onClose={() => setInteractionModal(null)}
      />
    </Modal>
  );
};
