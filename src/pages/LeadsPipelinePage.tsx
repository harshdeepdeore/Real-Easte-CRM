import React from 'react';
import { useCrm } from '../context/CrmContext';
import { InterestBadge } from '../components/ui/Badge';
import { formatBudgetRange, formatPhone, getClientDisplayName } from '../utils/formatters';
import type { Client } from '../types/crm';
import { PIPELINE_STAGES } from '../data/mockData';
import { ChevronRight, ChevronLeft, MapPin } from 'lucide-react';

export const LeadsPipelinePage: React.FC = () => {
  const { clients, updateClient, setSelectedClientForModal } = useCrm();

  const handleMoveStage = (client: Client, direction: 'next' | 'prev', e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = PIPELINE_STAGES.indexOf(client.pipelineStage);
    if (currentIndex === -1) return;

    const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (newIndex >= 0 && newIndex < PIPELINE_STAGES.length) {
      const nextStage = PIPELINE_STAGES[newIndex];
      void updateClient(client.id, { pipelineStage: nextStage });
    }
  };

  return (
    <div className="space-y-5">
      {/* Compact Header Bar */}
      <div className="bg-[var(--color-surface)] px-4 py-3.5 rounded-lg border border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-xs text-[var(--color-muted)]">
          Move enquiries across deal stages without altering client interest level.
        </p>
        <span className="text-xs font-medium text-[var(--color-ink-2)] tabular-nums whitespace-nowrap">
          {clients.length} total leads
        </span>
      </div>

      {/* Horizontal Scrollable Pipeline Columns */}
      <div className="flex gap-3.5 overflow-x-auto pb-4 snap-x">
        {PIPELINE_STAGES.map((stage, stageIdx) => {
          const stageClients = clients.filter((c) => c.pipelineStage === stage);

          return (
            <div
              key={stage}
              className="w-72 shrink-0 flex flex-col bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] rounded-lg p-2.5 max-h-[calc(100dvh-13rem)] overflow-hidden snap-start"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-1 pb-2.5 mb-2 border-b border-[var(--color-rule)]">
                <span className="text-xs font-semibold text-[var(--color-ink)]">{stage}</span>
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--color-surface)] text-[var(--color-muted)] font-medium border border-[var(--color-rule)] tabular-nums">
                  {stageClients.length}
                </span>
              </div>

              {/* Cards List in this stage */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
                {stageClients.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[var(--color-muted)]">
                    No leads
                  </div>
                ) : (
                  stageClients.map((client) => (
                    <div
                      key={client.id}
                      onClick={() => setSelectedClientForModal(client)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedClientForModal(client);
                        }
                      }}
                      className="p-3 bg-[var(--color-surface)] rounded-md border border-[var(--color-rule)] hover:border-[var(--color-rule-strong)] transition-colors cursor-pointer space-y-2 select-none group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors truncate">
                            {getClientDisplayName(client)}
                          </p>
                          <p className="text-[11px] text-[var(--color-muted)] tabular-nums">
                            {formatPhone(client.phone)}
                          </p>
                        </div>
                        <InterestBadge level={client.interestLevel} size="sm" compact />
                      </div>

                      <div className="text-xs space-y-0.5">
                        <p className="font-medium text-[var(--color-ink)] truncate">
                          {client.requirement || 'Requirement not set'}
                        </p>
                        {Boolean((client.budgetMin && client.budgetMin > 0) || (client.budgetMax && client.budgetMax > 0)) && (
                          <p className="text-[var(--color-accent)] font-medium text-[11px] tabular-nums">
                            {formatBudgetRange(client.budgetMin, client.budgetMax)}
                          </p>
                        )}
                        <p className="text-[var(--color-muted)] text-[11px] flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {client.preferredLocations.length > 0
                              ? client.preferredLocations.join(', ')
                              : 'Location not set'}
                          </span>
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[var(--color-rule)] flex items-center justify-between text-[11px]">
                        <span className="text-[var(--color-muted)] truncate">
                          {client.leadSource}
                        </span>

                        {/* Pipeline Stage Shifters */}
                        <div className="flex items-center gap-1">
                          {stageIdx > 0 && (
                            <button
                              type="button"
                              onClick={(e) => handleMoveStage(client, 'prev', e)}
                              title={`Move back to ${PIPELINE_STAGES[stageIdx - 1]}`}
                              aria-label={`Move ${getClientDisplayName(client)} back to ${PIPELINE_STAGES[stageIdx - 1]}`}
                              className="p-1 rounded text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] transition-colors"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {stageIdx < PIPELINE_STAGES.length - 1 && (
                            <button
                              type="button"
                              onClick={(e) => handleMoveStage(client, 'next', e)}
                              title={`Move forward to ${PIPELINE_STAGES[stageIdx + 1]}`}
                              aria-label={`Move ${getClientDisplayName(client)} to ${PIPELINE_STAGES[stageIdx + 1]}`}
                              className="p-1 rounded text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] transition-colors"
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
