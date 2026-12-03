import React, { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { InteractionOutcome, PipelineStage } from '../../types/crm';
import { Phone, MessageSquare, Calendar, Clock, FileText } from 'lucide-react';
import { PIPELINE_STAGES } from '../../data/mockData';

export const LogInteractionModal: React.FC = () => {
  const { interactionModal, setInteractionModal, logManualInteraction, updateClient } = useCrm();

  if (!interactionModal) return null;
  const { client, type } = interactionModal;

  const [outcome, setOutcome] = useState<InteractionOutcome>(
    type === 'Call' ? 'Connected - Follow-up Requested' : 'Connected - Sent Requirement & Brochure'
  );
  const [notes, setNotes] = useState('');
  const [scheduleFollowUp, setScheduleFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [followUpTime, setFollowUpTime] = useState('11:00 AM');
  const [pipelineStage, setPipelineStage] = useState<PipelineStage>(client.pipelineStage);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const outcomes: InteractionOutcome[] = [
    'Connected - Site Visit Scheduled',
    'Connected - Sent Requirement & Brochure',
    'Connected - Follow-up Requested',
    'Call Back Later / Busy',
    'Ringing / No Answer',
    'Not Interested / Budget Mismatch',
    'Wrong Number',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Save interaction
    logManualInteraction({
      clientId: client.id,
      clientName: client.name,
      type,
      outcome,
      notes: notes.trim(),
      followUpDate: scheduleFollowUp ? followUpDate : undefined,
      followUpTime: scheduleFollowUp ? followUpTime : undefined,
    });

    // If broker adjusted pipeline stage, update it
    if (pipelineStage !== client.pipelineStage) {
      updateClient(client.id, { pipelineStage });
    }

    setIsSubmitting(false);
    setInteractionModal(null);
  };

  return (
    <Modal
      isOpen={Boolean(interactionModal)}
      onClose={() => setInteractionModal(null)}
      title={`Log ${type} Interaction`}
      subtitle={`Record the outcome of your ${type.toLowerCase()} with ${client.name}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Client quick info strip */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              type === 'Call' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'
            }`}>
              {type === 'Call' ? <Phone className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{client.name}</p>
              <p className="text-xs text-slate-500">{client.phone} • {client.requirement}</p>
            </div>
          </div>
          <span className="text-xs px-2 py-1 rounded bg-slate-200/70 text-slate-700 font-medium">
            Stage: {client.pipelineStage}
          </span>
        </div>

        {/* Outcome Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Interaction Outcome <span className="text-rose-500">*</span>
          </label>
          <select
            value={outcome}
            onChange={(e) => setOutcome(e.target.value as InteractionOutcome)}
            className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {outcomes.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>

        {/* Update Pipeline Stage (optional) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Update Pipeline Stage (Optional)
          </label>
          <select
            value={pipelineStage}
            onChange={(e) => setPipelineStage(e.target.value as PipelineStage)}
            className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {PIPELINE_STAGES.map((s) => (
              <option key={s} value={s}>
                {s} {s === client.pipelineStage ? '(Current)' : ''}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-slate-400 mt-1">
            Updating pipeline stage will not affect client interest level ({client.interestLevel}).
          </p>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-slate-500" /> Interaction Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Key discussion points, budget updates, preferred inspection timing..."
            className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Follow-up Schedule Toggle */}
        <div className="pt-2 border-t border-slate-100">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={scheduleFollowUp}
              onChange={(e) => setScheduleFollowUp(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            />
            <span className="text-sm font-medium text-slate-800">
              Schedule Next Follow-Up for this client
            </span>
          </label>

          {scheduleFollowUp && (
            <div className="grid grid-cols-2 gap-3 mt-3 pl-6">
              <div>
                <label className="block text-xs text-slate-500 mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Date
                </label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Time
                </label>
                <input
                  type="text"
                  value={followUpTime}
                  onChange={(e) => setFollowUpTime(e.target.value)}
                  placeholder="11:00 AM"
                  className="w-full text-xs rounded-lg border border-slate-300 px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setInteractionModal(null)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
          >
            Save & Update Activity
          </Button>
        </div>
      </form>
    </Modal>
  );
};
