import React, { useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { InterestBadge, PipelineBadge } from '../components/ui/Badge';
import { formatBudgetRange, formatPhone, formatDisplayDate } from '../utils/formatters';
import { buildWhatsAppUrl, getClientFollowUpMessage } from '../utils/whatsapp';
import {
  Users,
  Search,
  Plus,
  Phone,
  MessageSquare,
  MapPin,
  Filter,
  Eye,
  Trash2,
  LayoutGrid,
  Table as TableIcon,
} from 'lucide-react';
import type { InterestLevel, PipelineStage, Client } from '../types/crm';
import { PIPELINE_STAGES } from '../data/mockData';

export const ClientsPage: React.FC = () => {
  const {
    filteredClients,
    clientInterestFilter,
    setClientInterestFilter,
    clientPipelineFilter,
    setClientPipelineFilter,
    searchQuery,
    setSearchQuery,
    setIsAddClientModalOpen,
    setSelectedClientForModal,
    setInteractionModal,
    deleteClient,
  } = useCrm();

  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const interestFilters: ('All' | InterestLevel)[] = [
    'All',
    'Hot',
    'Warm',
    'Cold',
    'Not Interested',
  ];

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
    <div className="space-y-5">
      {/* Page Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200/90 shadow-subtle">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Clients & Enquiries ({filteredClients.length})
            </h2>
            <p className="text-xs text-slate-500">
              Manage buyers, commercial investors, and property requirements
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="hidden sm:flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md ${
                viewMode === 'table' ? 'bg-white shadow-xs text-indigo-600' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Table view"
            >
              <TableIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-md ${
                viewMode === 'cards' ? 'bg-white shadow-xs text-indigo-600' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Card view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsAddClientModalOpen(true)}
          >
            Add Client
          </Button>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-subtle space-y-3">
        {/* Interest Level Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Interest:
          </span>
          {interestFilters.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setClientInterestFilter(lvl)}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors font-medium ${
                clientInterestFilter === lvl
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        {/* Search & Pipeline Dropdown */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1 border-t border-slate-100">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client name, phone number, location, or requirement..."
              className="w-full text-xs rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="sm:col-span-4 flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 shrink-0">Stage:</span>
            <select
              value={clientPipelineFilter}
              onChange={(e) => setClientPipelineFilter(e.target.value as 'All' | PipelineStage)}
              className="w-full text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Stages</option>
              {PIPELINE_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Client List Content */}
      {filteredClients.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800">No clients match your filter</p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try adjusting your search query, interest filter, or pipeline stage filter.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setClientInterestFilter('All');
              setClientPipelineFilter('All');
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Client Name & Phone</th>
                  <th className="py-3 px-4">Requirement & Budget</th>
                  <th className="py-3 px-4">Locations</th>
                  <th className="py-3 px-4">Interest & Stage</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Next Follow-up</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Name & Phone */}
                    <td className="py-3.5 px-4">
                      <div
                        onClick={() => setSelectedClientForModal(client)}
                        className="font-semibold text-slate-900 hover:text-indigo-600 cursor-pointer"
                      >
                        {client.name}
                      </div>
                      <div className="text-slate-500 font-mono text-[11px] mt-0.5">
                        {formatPhone(client.phone)}
                      </div>
                    </td>

                    {/* Requirement & Budget */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{client.requirement}</div>
                      <div className="text-indigo-700 font-semibold text-[11px] mt-0.5">
                        {formatBudgetRange(client.budgetMin, client.budgetMax)}
                      </div>
                    </td>

                    {/* Locations */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1 text-slate-600">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{client.preferredLocations.join(', ')}</span>
                      </div>
                    </td>

                    {/* Interest & Stage */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1 items-start">
                        <InterestBadge level={client.interestLevel} size="sm" />
                        <PipelineBadge stage={client.pipelineStage} size="sm" />
                      </div>
                    </td>

                    {/* Source */}
                    <td className="py-3.5 px-4">
                      <span className="text-slate-600 font-medium">{client.leadSource}</span>
                    </td>

                    {/* Next Follow-up */}
                    <td className="py-3.5 px-4">
                      <span className="text-slate-700 font-medium">
                        {client.nextFollowUpDate ? formatDisplayDate(client.nextFollowUpDate) : '—'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCall(client)}
                          title="Call Client"
                          className="p-1.5 rounded-lg border border-slate-200 text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleWhatsApp(client)}
                          title="WhatsApp Client"
                          className="p-1.5 rounded-lg border border-slate-200 text-emerald-600 hover:bg-emerald-50 transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedClientForModal(client)}
                          title="View Details"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete client record for ${client.name}?`)) {
                              deleteClient(client.id);
                            }
                          }}
                          title="Delete Client"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              className="p-4 rounded-xl border border-slate-200/90 bg-white shadow-subtle hover:shadow-card transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3
                      onClick={() => setSelectedClientForModal(client)}
                      className="font-semibold text-slate-900 hover:text-indigo-600 cursor-pointer"
                    >
                      {client.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">
                      {formatPhone(client.phone)}
                    </p>
                  </div>
                  <InterestBadge level={client.interestLevel} size="sm" />
                </div>

                <div className="text-xs space-y-1 pt-1 border-t border-slate-100">
                  <p className="font-medium text-slate-800">{client.requirement}</p>
                  <p className="text-indigo-700 font-semibold">
                    {formatBudgetRange(client.budgetMin, client.budgetMax)}
                  </p>
                  <p className="text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {client.preferredLocations.join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <PipelineBadge stage={client.pipelineStage} size="sm" />
                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {client.leadSource}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Phone className="w-3 h-3 text-indigo-600" />}
                  onClick={() => handleCall(client)}
                >
                  Call
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<MessageSquare className="w-3 h-3 text-emerald-600" />}
                  onClick={() => handleWhatsApp(client)}
                  className="text-emerald-700 border-emerald-200 bg-emerald-50/30"
                >
                  WhatsApp
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedClientForModal(client)}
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
