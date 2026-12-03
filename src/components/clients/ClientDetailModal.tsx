import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { InterestBadge, PipelineBadge } from '../ui/Badge';
import { formatBudgetRange, formatPhone, formatDisplayDate, formatRelativeTime } from '../../utils/formatters';
import { buildWhatsAppUrl, getClientFollowUpMessage } from '../../utils/whatsapp';
import { Phone, MessageSquare, MapPin, Calendar, Clock, Building, Tag, CheckCircle2 } from 'lucide-react';

export const ClientDetailModal: React.FC = () => {
  const {
    selectedClientForModal,
    setSelectedClientForModal,
    setInteractionModal,
    interactions,
    followUps,
    markFollowUpCompleted,
  } = useCrm();

  if (!selectedClientForModal) return null;
  const client = selectedClientForModal;

  const clientInteractions = interactions.filter((i) => i.clientId === client.id);
  const clientFollowUps = followUps.filter((f) => f.clientId === client.id);

  const handleCall = () => {
    window.open(`tel:${client.phone}`, '_self');
    setInteractionModal({ client, type: 'Call' });
  };

  const handleWhatsApp = () => {
    const text = getClientFollowUpMessage(client.name, 'Prime Realty Partners', client.requirement, client.preferredLocations[0] || '');
    const url = buildWhatsAppUrl(client.phone, text);
    window.open(url, '_blank');
    setInteractionModal({ client, type: 'WhatsApp' });
  };

  return (
    <Modal
      isOpen={Boolean(selectedClientForModal)}
      onClose={() => setSelectedClientForModal(null)}
      title={client.name}
      subtitle={`Enquiry registered on ${formatDisplayDate(client.createdAt)} via ${client.leadSource}`}
      maxWidth="xl"
    >
      <div className="space-y-6">
        {/* Top Badges & Contact Quick Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="flex flex-wrap items-center gap-2">
            <InterestBadge level={client.interestLevel} />
            <PipelineBadge stage={client.pipelineStage} />
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-200/70 text-slate-700 font-medium">
              Source: {client.leadSource}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Phone className="w-3.5 h-3.5 text-indigo-600" />}
              onClick={handleCall}
              className="flex-1 sm:flex-initial"
            >
              Call {formatPhone(client.phone)}
            </Button>

            <Button
              variant="secondary"
              size="sm"
              leftIcon={<MessageSquare className="w-3.5 h-3.5 text-emerald-600" />}
              onClick={handleWhatsApp}
              className="flex-1 sm:flex-initial text-emerald-700 hover:text-emerald-800"
            >
              WhatsApp
            </Button>
          </div>
        </div>

        {/* Requirements & Financial Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-subtle space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-slate-500" /> Property Requirement
            </h4>
            <p className="text-sm font-semibold text-slate-900">{client.requirement}</p>
            <div className="text-xs text-slate-600 space-y-1">
              <p>Type: <span className="font-medium text-slate-800">{client.propertyType}</span></p>
              <p className="flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>Locations: <span className="font-medium text-slate-800">{client.preferredLocations.join(', ')}</span></span>
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-subtle space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-slate-500" /> Financial Budget
            </h4>
            <p className="text-sm font-semibold text-indigo-700">
              {formatBudgetRange(client.budgetMin, client.budgetMax)}
            </p>
            <div className="text-xs text-slate-600 space-y-1">
              <p>Last Contacted: <span className="font-medium text-slate-800">{client.lastContactedAt ? formatRelativeTime(client.lastContactedAt) : 'Never'}</span></p>
              <p>Next Follow-Up: <span className="font-medium text-slate-800">{client.nextFollowUpDate ? formatDisplayDate(client.nextFollowUpDate) : 'Not scheduled'}</span></p>
            </div>
          </div>
        </div>

        {/* Broker Notes */}
        {client.notes && (
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Broker Notes & Requirement Details
            </h4>
            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {client.notes}
            </p>
          </div>
        )}

        {/* Follow-up tasks for this client */}
        <div>
          <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" /> Associated Follow-ups ({clientFollowUps.length})
          </h4>
          {clientFollowUps.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No scheduled follow-ups for this client.</p>
          ) : (
            <div className="space-y-2">
              {clientFollowUps.map((fu) => (
                <div
                  key={fu.id}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      fu.status === 'Completed' ? 'bg-emerald-500' : fu.status === 'Overdue' ? 'bg-rose-500' : 'bg-amber-500'
                    }`} />
                    <span className="font-medium text-slate-800">{fu.note}</span>
                    <span className="text-slate-400">({formatDisplayDate(fu.scheduledDate)} at {fu.dueTime})</span>
                  </div>
                  {fu.status !== 'Completed' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markFollowUpCompleted(fu.id)}
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    >
                      Done
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interaction History */}
        <div>
          <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" /> Recorded Interactions ({clientInteractions.length})
          </h4>
          {clientInteractions.length === 0 ? (
            <p className="text-xs text-slate-400 italic">
              No manual interactions recorded yet. Use the Call or WhatsApp buttons above to log outcomes.
            </p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {clientInteractions.map((int) => (
                <div key={int.id} className="p-2.5 rounded-lg border border-slate-200 bg-white text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                      {int.type === 'Call' ? <Phone className="w-3 h-3 text-indigo-600" /> : <MessageSquare className="w-3 h-3 text-emerald-600" />}
                      {int.outcome}
                    </span>
                    <span className="text-slate-400">{formatRelativeTime(int.timestamp)}</span>
                  </div>
                  {int.notes && <p className="text-slate-600">{int.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <Button variant="secondary" onClick={() => setSelectedClientForModal(null)}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
