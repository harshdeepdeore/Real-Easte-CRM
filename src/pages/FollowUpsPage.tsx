import React, { useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { formatDisplayDate, getClientDisplayName } from '../utils/formatters';
import { buildWhatsAppUrl, getClientFollowUpMessage } from '../utils/whatsapp';
import {
  Clock,
  Plus,
  AlertCircle,
  CheckCircle2,
  Phone,
  MessageSquare,
  Calendar,
  Check,
} from 'lucide-react';
import { Modal } from '../components/ui/Modal';

export const FollowUpsPage: React.FC = () => {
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
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id || '');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newTime, setNewTime] = useState('02:00 PM');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [newNote, setNewNote] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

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

  const displayedList = {
    all: followUps.filter((f) => f.status !== 'Completed'),
    overdue: overdueList,
    today: todayList,
    upcoming: upcomingList,
    completed: completedList,
  }[activeTab];

  const handleCreateFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === selectedClientId);
    if (!client) return;

    addFollowUp({
      clientId: client.id,
      clientName: client.name,
      clientPhone: client.phone,
      scheduledDate: newDate,
      dueTime: newTime,
      priority: newPriority,
      note: newNote.trim() || 'Scheduled follow-up call',
      propertyRequirement: client.requirement,
    });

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
    const text = getClientFollowUpMessage(client.name, 'Prime Realty Partners', client.requirement, client.preferredLocations[0] || 'Pune');
    const url = buildWhatsAppUrl(client.phone, text);
    window.open(url, '_blank');
    setInteractionModal({ client, type: 'WhatsApp' });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200/90 shadow-subtle">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Follow-ups & Reminder Schedule
            </h2>
            <p className="text-xs text-slate-500">
              Never let an active buyer or investor slip through the cracks
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddModalOpen(true)}
        >
          Add Follow-up
        </Button>
      </div>

      {/* KPI mini counter tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          onClick={() => setActiveTab('overdue')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            activeTab === 'overdue'
              ? 'border-rose-400 bg-rose-50/50 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-rose-700 font-semibold">
            <span>Overdue Follow-ups</span>
            <AlertCircle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold text-rose-600 mt-1">{overdueList.length}</p>
          <p className="text-[11px] text-rose-500">Requires urgent touchpoint</p>
        </div>

        <div
          onClick={() => setActiveTab('today')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            activeTab === 'today'
              ? 'border-amber-400 bg-amber-50/50 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-amber-800 font-semibold">
            <span>Due Today</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold text-amber-700 mt-1">{todayList.length}</p>
          <p className="text-[11px] text-amber-600">Calls scheduled for today</p>
        </div>

        <div
          onClick={() => setActiveTab('upcoming')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            activeTab === 'upcoming'
              ? 'border-indigo-400 bg-indigo-50/50 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-indigo-800 font-semibold">
            <span>Upcoming (Next 7 Days)</span>
            <Calendar className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold text-indigo-700 mt-1">{upcomingList.length}</p>
          <p className="text-[11px] text-indigo-600">Future scheduled touches</p>
        </div>

        <div
          onClick={() => setActiveTab('completed')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            activeTab === 'completed'
              ? 'border-emerald-400 bg-emerald-50/50 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-emerald-800 font-semibold">
            <span>Completed Follow-ups</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{completedList.length}</p>
          <p className="text-[11px] text-emerald-600">Successfully handled</p>
        </div>
      </div>

      {/* Main List */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-3 capitalize">
          {activeTab} Follow-ups ({displayedList.length})
        </h3>

        {displayedList.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No follow-ups found in this view.
          </div>
        ) : (
          <div className="space-y-3">
            {displayedList.map((fu) => {
              const isOverdue = fu.status === 'Overdue' || (fu.status !== 'Completed' && fu.scheduledDate < todayStr);

              return (
                <div
                  key={fu.id}
                  className={`p-3.5 rounded-lg border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isOverdue
                      ? 'border-rose-200 bg-rose-50/20'
                      : fu.status === 'Completed'
                      ? 'border-slate-200 bg-slate-50/40 opacity-75'
                      : 'border-slate-200/90 bg-white hover:bg-slate-50/70'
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
                      {isOverdue && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-semibold">
                          Overdue ({formatDisplayDate(fu.scheduledDate)})
                        </span>
                      )}
                      {!isOverdue && fu.status !== 'Completed' && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                          {formatDisplayDate(fu.scheduledDate)} at {fu.dueTime}
                        </span>
                      )}
                      {fu.status === 'Completed' && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                          Completed
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-800 font-medium">{fu.note}</p>
                    <p className="text-[11px] text-slate-500">Requirement: {fu.propertyRequirement}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Phone className="w-3.5 h-3.5 text-indigo-600" />}
                      onClick={() => handleCall(fu.clientId)}
                    >
                      Call
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<MessageSquare className="w-3.5 h-3.5 text-emerald-600" />}
                      onClick={() => handleWhatsApp(fu.clientId)}
                      className="text-emerald-700 border-emerald-200"
                    >
                      WhatsApp
                    </Button>

                    {fu.status !== 'Completed' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markFollowUpCompleted(fu.id)}
                        leftIcon={<Check className="w-3.5 h-3.5 text-emerald-600" />}
                      >
                        Mark Done
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Follow-Up Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Follow-up"
        subtitle="Set an action reminder for a client or prospective deal"
        maxWidth="md"
      >
        <form onSubmit={handleCreateFollowUp} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Select Client
            </label>
            <select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {getClientDisplayName(c)}{c.requirement ? ` (${c.requirement})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Time
              </label>
              <input
                type="text"
                required
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="11:30 AM"
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Priority Level
            </label>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as 'High' | 'Medium' | 'Low')}
              className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Action Description / Note
            </label>
            <textarea
              required
              rows={2}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="e.g. Call to discuss updated payment schedule from Godrej"
              className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Schedule Follow-up
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
