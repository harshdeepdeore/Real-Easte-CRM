import React from 'react';
import { useCrm } from '../context/CrmContext';
import { InterestBadge } from '../components/ui/Badge';
import { formatBudgetRange, formatPhone, getClientDisplayName } from '../utils/formatters';
import type { Client } from '../types/crm';
import { PIPELINE_STAGES } from '../data/mockData';
import { Kanban, ChevronRight, ChevronLeft, MapPin } from 'lucide-react';

export const LeadsPipelinePage: React.FC = () => {
  const { clients, updateClient, setSelectedClientForModal } = useCrm();

  const handleMoveStage = (client: Client, direction: 'next' | 'prev', e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = PIPELINE_STAGES.indexOf(client.pipelineStage);
    if (currentIndex === -1) return;

    const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (newIndex >= 0 && newIndex < PIPELINE_STAGES.length) {
      const nextStage = PIPELINE_STAGES[newIndex];
      // Note: Changing pipeline stage does NOT touch interestLevel!
      updateClient(client.id, { pipelineStage: nextStage });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Kanban className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Leads Pipeline Stages (Kanban)
            </h2>
            <p className="text-xs text-slate-500">
              Track deal flow progression from New Lead to Closed/Lost. Interest Level remains decoupled.
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
          Total Deals in Pipeline: <span className="font-semibold text-slate-800">{clients.length}</span>
        </div>
      </div>

      {/* Horizontal Scrollable Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x">
        {PIPELINE_STAGES.map((stage, stageIdx) => {
          const stageClients = clients.filter((c) => c.pipelineStage === stage);

          return (
            <div
              key={stage}
              className="w-72 sm:w-80 shrink-0 flex flex-col bg-slate-100/70 border border-slate-200 rounded-xl p-3 max-h-[calc(100vh-14rem)] overflow-hidden snap-start"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">{stage}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white text-slate-700 font-semibold border border-slate-200 shadow-xs">
                    {stageClients.length}
                  </span>
                </div>
              </div>

              {/* Cards List in this stage */}
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
                {stageClients.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400 italic">
                    No leads in this stage
                  </div>
                ) : (
                  stageClients.map((client) => (
                    <div
                      key={client.id}
                      onClick={() => setSelectedClientForModal(client)}
                      className="p-3 bg-white rounded-lg border border-slate-200 shadow-subtle hover:shadow-card hover:border-slate-300 transition-all cursor-pointer space-y-2 select-none group"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {getClientDisplayName(client)}
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            {formatPhone(client.phone)}
                          </p>
                        </div>
                        <InterestBadge level={client.interestLevel} size="sm" />
                      </div>

                      <div className="text-xs space-y-0.5 text-slate-700">
                        <p className="font-medium text-slate-800 truncate">{client.requirement}</p>
                        <p className="text-indigo-700 font-semibold text-[11px]">
                          {formatBudgetRange(client.budgetMin, client.budgetMax)}
                        </p>
                        <p className="text-slate-500 text-[11px] flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{client.preferredLocations.join(', ')}</span>
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 truncate">
                          Via: <span className="text-slate-600 font-medium">{client.leadSource}</span>
                        </span>

                        {/* Pipeline Stage Shifters */}
                        <div className="flex items-center gap-1">
                          {stageIdx > 0 && (
                            <button
                              type="button"
                              onClick={(e) => handleMoveStage(client, 'prev', e)}
                              title={`Move back to ${PIPELINE_STAGES[stageIdx - 1]}`}
                              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {stageIdx < PIPELINE_STAGES.length - 1 && (
                            <button
                              type="button"
                              onClick={(e) => handleMoveStage(client, 'next', e)}
                              title={`Advance to ${PIPELINE_STAGES[stageIdx + 1]}`}
                              className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
