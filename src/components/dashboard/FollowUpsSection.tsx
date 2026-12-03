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
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight flex items-center gap-2">
              Actionable Follow-ups
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                {allFollowUps.length} pending
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Track overdue client touchpoints and calls scheduled for today
            </p>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-1 rounded-md transition-colors font-medium ${
              activeTab === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({allFollowUps.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('overdue')}
            className={`px-2.5 py-1 rounded-md transition-colors font-medium ${
              activeTab === 'overdue'
                ? 'bg-rose-50 text-rose-700 font-semibold shadow-sm'
                : 'text-rose-600 hover:text-rose-800'
            }`}
          >
            Overdue ({overdueFollowUps.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className={`px-2.5 py-1 rounded-md transition-colors font-medium ${
              activeTab === 'today'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Today ({todayFollowUps.length})
          </button>
        </div>
      </div>

      {/* List */}
      {displayedFollowUps.length === 0 ? (
        <div className="py-8 text-center text-slate-400 text-xs">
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
                    ? 'border-rose-200 bg-rose-50/20 hover:bg-rose-50/40'
                    : 'border-slate-200/80 bg-white hover:bg-slate-50/70'
                }`}
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-900">
                      {fu.clientName}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      {fu.clientPhone}
                    </span>
                    {isOverdue ? (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Overdue ({formatDisplayDate(fu.scheduledDate)})
                      </span>
                    ) : (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                        Today at {fu.dueTime}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-700 font-medium">
                    {fu.note}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Requirement: {fu.propertyRequirement}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleCall(fu.clientId)}
                    title="Quick Call"
                    className="p-1.5 rounded-lg border border-slate-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWhatsApp(fu.clientId)}
                    title="Send WhatsApp Follow-up"
                    className="p-1.5 rounded-lg border border-slate-200 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => markFollowUpCompleted(fu.id)}
                    leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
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
      <div className="mt-3 pt-3 border-t border-slate-100 flex justify-end">
        <button
          type="button"
          onClick={() => setActivePage('follow-ups')}
          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
        >
          <span>View full follow-ups calendar</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
