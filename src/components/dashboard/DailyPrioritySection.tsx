import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { Button } from '../ui/Button';
import { InterestBadge, PipelineBadge } from '../ui/Badge';
import { formatPhone, formatBudgetRange } from '../../utils/formatters';
import { buildWhatsAppUrl, getClientFollowUpMessage } from '../../utils/whatsapp';
import { Phone, MessageSquare, ExternalLink, MapPin, CheckSquare } from 'lucide-react';
import type { Client } from '../../types/crm';

export const DailyPrioritySection: React.FC = () => {
  const {
    dailyPriorityClients,
    setSelectedClientForModal,
    setInteractionModal,
    setActivePage,
  } = useCrm();

  const handleCall = (client: Client) => {
    window.open(`tel:${client.phone}`, '_self');
    setInteractionModal({ client, type: 'Call' });
  };

  const handleWhatsApp = (client: Client) => {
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
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight flex items-center gap-2">
              Today's Priorities & High-Intent Enquiries
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-semibold">
                {dailyPriorityClients.length} clients
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Immediate client follow-ups, scheduled calls, and hot leads requiring action today
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('clients')}
          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 self-start sm:self-auto"
        >
          <span>View all clients</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>

      {/* Client List */}
      {dailyPriorityClients.length === 0 ? (
        <div className="py-8 text-center text-slate-400 text-xs">
          No pending priority clients for today. Great job!
        </div>
      ) : (
        <div className="space-y-3">
          {dailyPriorityClients.map((client) => (
            <div
              key={client.id}
              className="p-3.5 rounded-lg border border-slate-200/80 bg-slate-50/40 hover:bg-slate-50 transition-all hover:border-slate-300 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5"
            >
              {/* Left Details */}
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4
                    onClick={() => setSelectedClientForModal(client)}
                    className="text-sm font-semibold text-slate-900 hover:text-indigo-600 cursor-pointer transition-colors"
                  >
                    {client.name}
                  </h4>
                  <span className="text-xs text-slate-500 font-mono">
                    {formatPhone(client.phone)}
                  </span>
                  <InterestBadge level={client.interestLevel} size="sm" />
                  <PipelineBadge stage={client.pipelineStage} size="sm" />
                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-200/60 text-slate-600">
                    {client.leadSource}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span className="font-medium text-slate-800">
                    {client.requirement}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-indigo-700 font-medium">
                    {formatBudgetRange(client.budgetMin, client.budgetMax)}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="flex items-center gap-1 text-slate-500">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    {client.preferredLocations.join(', ')}
                  </span>
                </div>

                {client.notes && (
                  <p className="text-xs text-slate-500 line-clamp-1 italic pt-0.5">
                    "{client.notes}"
                  </p>
                )}
              </div>

              {/* Right Quick Actions */}
              <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Phone className="w-3.5 h-3.5 text-indigo-600" />}
                  onClick={() => handleCall(client)}
                  title={`Call ${client.name} & log outcome`}
                >
                  Quick Call
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<MessageSquare className="w-3.5 h-3.5 text-emerald-600" />}
                  onClick={() => handleWhatsApp(client)}
                  title={`Open prefilled WhatsApp with ${client.name}`}
                  className="text-emerald-700 hover:text-emerald-800 border-emerald-200/80 bg-emerald-50/40"
                >
                  WhatsApp
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedClientForModal(client)}
                  title="View full requirement & history"
                >
                  View
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
