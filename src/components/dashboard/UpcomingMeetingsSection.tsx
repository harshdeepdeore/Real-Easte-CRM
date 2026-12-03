import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { Button } from '../ui/Button';
import { formatDisplayDate } from '../../utils/formatters';
import { buildWhatsAppUrl, getMeetingConfirmationMessage } from '../../utils/whatsapp';
import { CalendarDays, MapPin, Clock, MessageSquare, Check, ArrowRight, Building } from 'lucide-react';
import type { Meeting } from '../../types/crm';

export const UpcomingMeetingsSection: React.FC = () => {
  const {
    upcomingMeetings,
    updateMeetingStatus,
    setInteractionModal,
    clients,
    setActivePage,
  } = useCrm();

  const handleSendConfirmation = (meeting: Meeting) => {
    const message = getMeetingConfirmationMessage(
      meeting.clientName,
      meeting.propertyName,
      meeting.location,
      meeting.date,
      meeting.time,
      'Prime Realty Partners'
    );
    const url = buildWhatsAppUrl(meeting.clientPhone, message);
    window.open(url, '_blank');

    // Also trigger log interaction
    const client = clients.find((c) => c.id === meeting.clientId);
    if (client) {
      setInteractionModal({ client, type: 'WhatsApp' });
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight flex items-center gap-2">
              Upcoming Meetings & Site Visits
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                {upcomingMeetings.length} scheduled
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Site walkthroughs, sample flat tours, and developer negotiation meetings
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('meetings')}
          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 self-start sm:self-auto"
        >
          <span>View calendar</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Appointments List */}
      {upcomingMeetings.length === 0 ? (
        <div className="py-8 text-center text-slate-400 text-xs">
          No site visits scheduled for the upcoming days.
        </div>
      ) : (
        <div className="space-y-3">
          {upcomingMeetings.map((meeting) => (
            <div
              key={meeting.id}
              className="p-3.5 rounded-lg border border-slate-200/80 bg-white hover:bg-slate-50/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {meeting.clientName}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {meeting.clientPhone}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">
                    {meeting.type}
                  </span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                    meeting.status === 'Confirmed'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}>
                    {meeting.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span className="font-medium text-slate-800 flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    {meeting.propertyName}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="flex items-center gap-1 text-slate-500">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {meeting.location}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="flex items-center gap-1 font-semibold text-indigo-700">
                    <Clock className="w-3 h-3 text-indigo-500" />
                    {formatDisplayDate(meeting.date)} at {meeting.time}
                  </span>
                </div>

                {meeting.notes && (
                  <p className="text-xs text-slate-500 italic">
                    "{meeting.notes}"
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<MessageSquare className="w-3.5 h-3.5 text-emerald-600" />}
                  onClick={() => handleSendConfirmation(meeting)}
                  className="text-xs text-emerald-700 hover:text-emerald-800 bg-emerald-50/30 border-emerald-200"
                >
                  Send Confirmation
                </Button>

                {meeting.status !== 'Completed' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updateMeetingStatus(meeting.id, 'Completed')}
                    leftIcon={<Check className="w-3.5 h-3.5 text-slate-500" />}
                    className="text-xs"
                  >
                    Mark Done
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
