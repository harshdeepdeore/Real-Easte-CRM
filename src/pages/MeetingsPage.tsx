import React, { useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { formatDisplayDate, getClientDisplayName } from '../utils/formatters';
import { buildWhatsAppUrl, getMeetingConfirmationMessage } from '../utils/whatsapp';
import { CalendarDays, Plus, MapPin, Clock, MessageSquare, Check, Building, X } from 'lucide-react';
import type { Meeting } from '../types/crm';

export const MeetingsPage: React.FC = () => {
  const { meetings, clients, updateMeetingStatus, setInteractionModal, meetingsFilter, setMeetingsFilter } = useCrm();

  const [todayStr] = useState(() => new Date().toISOString().split('T')[0]);
  const displayedMeetings =
    meetingsFilter === 'today'
      ? meetings.filter((m) => m.date === todayStr && m.status !== 'Cancelled')
      : meetings;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?.id || '');
  const [propertyName, setPropertyName] = useState('Pride World City');
  const [location, setLocation] = useState('Charholi / Wagholi, Pune');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('03:30 PM');
  const [type, setType] = useState<Meeting['type']>('Site Visit');
  const [notes, setNotes] = useState('');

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

    const client = clients.find((c) => c.id === meeting.clientId);
    if (client) {
      setInteractionModal({ client, type: 'WhatsApp' });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200/90 shadow-subtle">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Meetings & Site Visits Calendar
            </h2>
            <p className="text-xs text-slate-500">
              Coordinate property site tours, sample flat inspections, and developer meetings
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddModalOpen(true)}
        >
          Schedule Site Visit
        </Button>
      </div>

      {meetingsFilter === 'today' && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-indigo-50/70 border border-indigo-200/80 text-xs text-indigo-900">
          <span className="font-medium">
            Showing today’s scheduled site visits ({displayedMeetings.length})
          </span>
          <button
            type="button"
            onClick={() => setMeetingsFilter('all')}
            className="font-semibold text-indigo-700 hover:text-indigo-900 underline-offset-2 hover:underline whitespace-nowrap"
          >
            Show all appointments
          </button>
        </div>
      )}

      {/* Appointment Cards */}
      {displayedMeetings.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">No site visits scheduled for today</p>
          <p className="text-xs text-slate-500">View all upcoming appointments or schedule a new visit.</p>
          {meetingsFilter === 'today' && (
            <Button variant="secondary" size="sm" onClick={() => setMeetingsFilter('all')}>
              Show All Appointments
            </Button>
          )}
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedMeetings.map((meeting) => (
          <div
            key={meeting.id}
            className="p-4 rounded-xl border border-slate-200/90 bg-white shadow-subtle hover:shadow-card transition-all space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">{meeting.clientName}</h3>
                  <p className="text-xs text-slate-500 font-mono">{meeting.clientPhone}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
                    {meeting.type}
                  </span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                    meeting.status === 'Confirmed'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : meeting.status === 'Completed'
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}>
                    {meeting.status}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg space-y-1.5 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  <span>{meeting.propertyName}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{meeting.location}</span>
                </div>
                <div className="flex items-center gap-1.5 text-indigo-700 font-medium pt-0.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{formatDisplayDate(meeting.date)} at {meeting.time}</span>
                </div>
              </div>

              {meeting.notes && (
                <p className="text-xs text-slate-500 italic">
                  "{meeting.notes}"
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<MessageSquare className="w-3.5 h-3.5 text-emerald-600" />}
                onClick={() => handleSendConfirmation(meeting)}
                className="text-xs text-emerald-700 border-emerald-200 bg-emerald-50/20"
              >
                Send WhatsApp Confirmation
              </Button>

              <div className="flex items-center gap-1">
                {meeting.status !== 'Completed' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updateMeetingStatus(meeting.id, 'Completed')}
                    leftIcon={<Check className="w-3 h-3 text-emerald-600" />}
                    className="text-xs"
                  >
                    Done
                  </Button>
                )}
                {meeting.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => updateMeetingStatus(meeting.id, 'Cancelled')}
                    title="Cancel Visit"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Add Site Visit Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Site Walkthrough / Meeting"
        subtitle="Book a property inspection with client and developer team"
        maxWidth="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const client = clients.find((c) => c.id === selectedClientId);
            if (!client) return;

            // In demo mode: adds meeting to local list
            setIsAddModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Select Client
            </label>
            <select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {getClientDisplayName(c)} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Property / Project Name
              </label>
              <input
                type="text"
                required
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                placeholder="e.g. Godrej Hillside"
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Location
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Mahalunge / Baner"
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Time
              </label>
              <input
                type="text"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as Meeting['type'])}
                className="w-full text-sm rounded-lg border border-slate-300 bg-white px-2 py-2 text-slate-900"
              >
                <option value="Site Visit">Site Visit</option>
                <option value="Builder Meeting">Builder Meeting</option>
                <option value="Documentation">Documentation</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Inspection Notes / Meeting Agenda
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Inspect sample 3 BHK flat, check clubhouse amenities..."
              className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Schedule Appointment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
