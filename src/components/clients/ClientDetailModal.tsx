import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCrm } from '../../context/CrmContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { InterestBadge, PipelineBadge } from '../ui/Badge';
import { VoiceNoteInput } from '../ui/VoiceNoteInput';
import {
  formatBudgetRange,
  formatPhone,
  formatDisplayDate,
  formatRelativeTime,
  getClientDisplayName,
  hasClientName,
} from '../../utils/formatters';
import { buildWhatsAppUrl, getClientFollowUpMessage } from '../../utils/whatsapp';
import { PUNE_LOCATIONS, PROPERTY_TYPES, PIPELINE_STAGES } from '../../data/mockData';
import type {
  Client,
  InterestLevel,
  PipelineStage,
  PropertyType,
  ActivityType,
} from '../../types/crm';
import {
  Phone,
  MessageSquare,
  MapPin,
  Clock,
  CheckCircle2,
  Pencil,
  ClipboardPlus,
  Mail,
  UserPlus,
  Calendar,
  Award,
  Activity as ActivityIcon,
  Trash2,
} from 'lucide-react';

const ClientProfileContent: React.FC<{
  client: Client;
  onClose: () => void;
}> = ({ client, onClose }) => {
  const { profile } = useAuth();
  const {
    activities,
    followUps,
    markFollowUpCompleted,
    setInteractionModal,
    updateClient,
    deleteClient,
  } = useCrm();

  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  // Edit form state initialized cleanly for this client key
  const [editName, setEditName] = useState(client.name);
  const [editPhone, setEditPhone] = useState(client.phone);
  const [editEmail, setEditEmail] = useState(client.email || '');
  const [editInterest, setEditInterest] = useState<InterestLevel>(client.interestLevel);
  const [editStage, setEditStage] = useState<PipelineStage>(client.pipelineStage);
  const [editReq, setEditReq] = useState(client.requirement);
  const [editType, setEditType] = useState<PropertyType>(client.propertyType);
  const [editLocations, setEditLocations] = useState<string[]>(client.preferredLocations);
  const [editMinLakhs, setEditMinLakhs] = useState(
    client.budgetMin && client.budgetMin > 0 ? String(Math.round(client.budgetMin / 100000)) : ''
  );
  const [editMaxLakhs, setEditMaxLakhs] = useState(
    client.budgetMax && client.budgetMax > 0 ? String(Math.round(client.budgetMax / 100000)) : ''
  );
  const [editFollowUpDate, setEditFollowUpDate] = useState(client.nextFollowUpDate || '');
  const [editNotes, setEditNotes] = useState(client.notes || '');
  const [editError, setEditError] = useState('');

  const named = hasClientName(client);
  const displayName = getClientDisplayName(client);

  const clientFollowUps = followUps.filter((f) => f.clientId === client.id);
  const pendingFollowUps = clientFollowUps.filter((f) => f.status !== 'Completed');
  const clientTimeline = [...activities]
    .filter((a) => a.clientId === client.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const handleCall = () => {
    window.open(`tel:${client.phone}`, '_self');
    setInteractionModal({ client, type: 'Call' });
  };

  const handleWhatsApp = () => {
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

  const handleLogActivity = () => {
    setInteractionModal({ client, type: 'Call' });
  };

  const toggleEditLocation = (loc: string) => {
    setEditLocations((prev) =>
      prev.includes(loc) ? prev.filter((item) => item !== loc) : [...prev, loc]
    );
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = editPhone.replace(/\D/g, '');
    if (!cleanPhone || (cleanPhone.length !== 10 && cleanPhone.length !== 12)) {
      setEditError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    const minVal = editMinLakhs.trim() ? Number(editMinLakhs) : null;
    const maxVal = editMaxLakhs.trim() ? Number(editMaxLakhs) : null;
    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      setEditError('Max budget must be greater than or equal to min budget.');
      return;
    }

    setSavingEdit(true);
    await updateClient(client.id, {
      name: editName.trim(),
      phone: cleanPhone,
      email: editEmail.trim() || null,
      interestLevel: editInterest,
      pipelineStage: editStage,
      requirement: editReq.trim(),
      propertyType: editType,
      preferredLocations: editLocations,
      budgetMin: minVal !== null ? Math.round(minVal * 100000) : null,
      budgetMax: maxVal !== null ? Math.round(maxVal * 100000) : null,
      nextFollowUpDate: editFollowUpDate || null,
      notes: editNotes.trim(),
      isPriority: editInterest === 'Hot',
    });
    setSavingEdit(false);

    setEditError('');
    setIsEditing(false);
  };

  const getTimelineIcon = (type: ActivityType) => {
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
        return <Award className="w-3 h-3 text-[var(--color-success)]" />;
      case 'followup_completed':
        return <Clock className="w-3 h-3 text-[var(--color-ink-2)]" />;
      default:
        return <ActivityIcon className="w-3 h-3 text-[var(--color-muted)]" />;
    }
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSaveEdit} className="space-y-4">
        {editError && (
          <div className="px-3 py-2 rounded-lg bg-[var(--color-danger-soft)] border border-[var(--color-danger-border)] text-xs text-[var(--color-danger)]">
            {editError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="edit-name" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
              Client Name
            </label>
            <input
              id="edit-name"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Add client name"
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
            />
          </div>

          <div>
            <label htmlFor="edit-phone" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
              Phone Number
            </label>
            <input
              id="edit-phone"
              type="tel"
              required
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="edit-interest" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
              Interest Level
            </label>
            <select
              id="edit-interest"
              value={editInterest}
              onChange={(e) => setEditInterest(e.target.value as InterestLevel)}
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
            >
              <option value="Hot">Hot</option>
              <option value="Warm">Warm</option>
              <option value="Cold">Cold</option>
              <option value="Not Interested">Not Interested</option>
            </select>
          </div>

          <div>
            <label htmlFor="edit-stage" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
              Pipeline Stage
            </label>
            <select
              id="edit-stage"
              value={editStage}
              onChange={(e) => setEditStage(e.target.value as PipelineStage)}
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
            >
              {PIPELINE_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="edit-req" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
              Property Requirement
            </label>
            <input
              id="edit-req"
              type="text"
              value={editReq}
              onChange={(e) => setEditReq(e.target.value)}
              placeholder="e.g. 3 BHK in Baner"
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
            />
          </div>

          <div>
            <label htmlFor="edit-type" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
              Property Type
            </label>
            <select
              id="edit-type"
              value={editType}
              onChange={(e) => setEditType(e.target.value as PropertyType)}
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="edit-min" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
              Min Budget (₹ L)
            </label>
            <input
              id="edit-min"
              type="number"
              min="0"
              value={editMinLakhs}
              onChange={(e) => setEditMinLakhs(e.target.value)}
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="edit-max" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
              Max Budget (₹ L)
            </label>
            <input
              id="edit-max"
              type="number"
              min="0"
              value={editMaxLakhs}
              onChange={(e) => setEditMaxLakhs(e.target.value)}
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="edit-followup" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
              Next Follow-up
            </label>
            <input
              id="edit-followup"
              type="date"
              value={editFollowUpDate}
              onChange={(e) => setEditFollowUpDate(e.target.value)}
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-[var(--color-ink-2)]">
            Preferred Locations
          </span>
          <div className="flex flex-wrap gap-1.5 p-2.5 rounded-lg bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] max-h-24 overflow-y-auto">
            {PUNE_LOCATIONS.map((loc) => {
              const selected = editLocations.includes(loc);
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => toggleEditLocation(loc)}
                  className={`px-2 py-0.5 rounded text-xs border transition-colors ${
                    selected
                      ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent-border)] font-medium'
                      : 'bg-[var(--color-surface)] text-[var(--color-muted)] border-[var(--color-rule)]'
                  }`}
                >
                  {loc}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="edit-email" className="block text-xs font-medium text-[var(--color-ink-2)] mb-1">
            Email (Optional)
          </label>
          <input
            id="edit-email"
            type="email"
            value={editEmail}
            onChange={(e) => setEditEmail(e.target.value)}
            className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
          />
        </div>

        <VoiceNoteInput
          id="edit-notes"
          label="Notes"
          value={editNotes}
          onChange={setEditNotes}
          rows={2}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--color-rule)]">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted)] hover:text-[var(--color-danger)] self-start"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete client</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => deleteClient(client.id)}
                className="font-semibold text-[var(--color-danger)] hover:underline"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="text-[var(--color-muted)]"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={savingEdit}>
              {savingEdit ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      {/* Prominent Contact Summary & Status */}
      <div className="p-4 rounded-lg bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-base font-semibold text-[var(--color-ink)] tabular-nums">
                {formatPhone(client.phone)}
              </p>
              {!named && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-xs font-medium text-[var(--color-accent)] hover:underline"
                >
                  + Add name
                </button>
              )}
            </div>
            {client.email && (
              <p className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>{client.email}</span>
              </p>
            )}
            <p className="text-xs text-[var(--color-muted)]">
              Added {formatDisplayDate(client.createdAt)} · Source: {client.leadSource}
            </p>
          </div>

          {/* Separate Interest Level & Pipeline Stage */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-[var(--color-muted)]">
                Interest
              </span>
              <InterestBadge level={client.interestLevel} size="sm" compact />
            </div>
            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-[var(--color-muted)]">
                Pipeline Stage
              </span>
              <PipelineBadge stage={client.pipelineStage} size="sm" />
            </div>
          </div>
        </div>

        {/* Clear Action Bar: Call, WhatsApp, Log Activity, Edit */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--color-rule)]">
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Phone className="w-3.5 h-3.5" />}
            onClick={handleCall}
          >
            Call
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<MessageSquare className="w-3.5 h-3.5 text-[var(--color-success)]" />}
            onClick={handleWhatsApp}
            className="text-[var(--color-success)] border-[var(--color-success-border)] bg-[var(--color-success-soft)]/50 hover:bg-[var(--color-success-soft)]"
          >
            WhatsApp
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<ClipboardPlus className="w-3.5 h-3.5 text-[var(--color-accent)]" />}
            onClick={handleLogActivity}
          >
            Log Activity
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Pencil className="w-3.5 h-3.5" />}
            onClick={() => setIsEditing(true)}
          >
            Edit
          </Button>
        </div>
      </div>

      {/* Property Requirements & Notes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Property Requirement
          </h3>
          <p className="text-sm font-semibold text-[var(--color-ink)]">
            {client.requirement || 'Not specified'}
          </p>
          <div className="text-xs text-[var(--color-ink-2)] space-y-1">
            <p>
              Type: <span className="font-medium text-[var(--color-ink)]">{client.propertyType}</span>
            </p>
            <p className="flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 text-[var(--color-muted)] shrink-0 mt-0.5" />
              <span>
                {client.preferredLocations.length > 0
                  ? client.preferredLocations.join(', ')
                  : 'Preferred location not set'}
              </span>
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Budget & Follow-up
          </h3>
          <p className="text-sm font-semibold text-[var(--color-accent)] tabular-nums">
            {formatBudgetRange(client.budgetMin, client.budgetMax)}
          </p>
          <div className="text-xs text-[var(--color-ink-2)] space-y-1">
            <p>
              Next Follow-up:{' '}
              <span className="font-medium text-[var(--color-ink)] tabular-nums">
                {client.nextFollowUpDate ? formatDisplayDate(client.nextFollowUpDate) : 'Not scheduled'}
              </span>
            </p>
            <p>
              Last Contacted:{' '}
              <span className="font-medium text-[var(--color-ink)] tabular-nums">
                {client.lastContactedAt ? formatRelativeTime(client.lastContactedAt) : 'Never'}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="p-3.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] space-y-1.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Notes
          </h3>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-xs font-medium text-[var(--color-accent)] hover:underline"
          >
            {client.notes ? 'Edit note' : '+ Add note'}
          </button>
        </div>
        {client.notes ? (
          <p className="text-sm text-[var(--color-ink-2)] whitespace-pre-wrap leading-relaxed">
            {client.notes}
          </p>
        ) : (
          <p className="text-xs text-[var(--color-muted)]">No notes saved yet.</p>
        )}
      </div>

      {/* Open Follow-ups (if any) */}
      {pendingFollowUps.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Open Follow-ups ({pendingFollowUps.length})
          </h3>
          <div className="divide-y divide-[var(--color-rule)] rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] overflow-hidden">
            {pendingFollowUps.map((fu) => (
              <div
                key={fu.id}
                className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[var(--color-ink)] truncate">{fu.note}</p>
                  <p className="text-[11px] text-[var(--color-muted)] tabular-nums mt-0.5">
                    {formatDisplayDate(fu.scheduledDate)} · {fu.dueTime}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                  onClick={() => markFollowUpCompleted(fu.id)}
                >
                  Done
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Simple Interaction History Timeline */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Interaction Timeline ({clientTimeline.length})
          </h3>
          <button
            type="button"
            onClick={handleLogActivity}
            className="text-xs font-medium text-[var(--color-accent)] hover:underline"
          >
            + Log activity
          </button>
        </div>

        {clientTimeline.length === 0 ? (
          <p className="text-xs text-[var(--color-muted)] py-3">
            No interactions logged for {displayName} yet.
          </p>
        ) : (
          <ol className="space-y-3 max-h-52 overflow-y-auto pr-1">
            {clientTimeline.map((item, idx) => {
              const isLast = idx === clientTimeline.length - 1;
              return (
                <li key={item.id} className="relative flex items-start gap-3">
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[11px] top-6 bottom-[-12px] w-px bg-[var(--color-rule)]"
                    />
                  )}
                  <span className="w-6 h-6 rounded-full bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] flex items-center justify-center shrink-0 relative z-10 mt-0.5">
                    {getTimelineIcon(item.type)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-[var(--color-ink)]">
                        {item.title}
                      </p>
                      <span className="text-[11px] text-[var(--color-muted)] tabular-nums whitespace-nowrap shrink-0">
                        {formatRelativeTime(item.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-ink-2)] mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="flex justify-end pt-2 border-t border-[var(--color-rule)]">
        <Button type="button" variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

export const ClientDetailModal: React.FC = () => {
  const { selectedClientForModal, setSelectedClientForModal } = useCrm();

  if (!selectedClientForModal) return null;

  const displayName = getClientDisplayName(selectedClientForModal);

  return (
    <Modal
      isOpen={Boolean(selectedClientForModal)}
      onClose={() => setSelectedClientForModal(null)}
      title={displayName}
      subtitle="Client Profile & History"
      maxWidth="lg"
    >
      <ClientProfileContent
        key={selectedClientForModal.id}
        client={selectedClientForModal}
        onClose={() => setSelectedClientForModal(null)}
      />
    </Modal>
  );
};
