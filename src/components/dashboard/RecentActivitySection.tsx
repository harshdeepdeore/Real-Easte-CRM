import React from 'react';
import { useCrm } from '../../context/CrmContext';
import { formatRelativeTime } from '../../utils/formatters';
import {
  Activity as ActivityIcon,
  Phone,
  MessageSquare,
  UserPlus,
  Calendar,
  CheckCircle2,
  Award,
  Clock,
} from 'lucide-react';
import type { ActivityType } from '../../types/crm';

export const RecentActivitySection: React.FC = () => {
  const { recentActivities, clients, setSelectedClientForModal } = useCrm();

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'call':
        return <Phone className="w-3.5 h-3.5 text-indigo-600" />;
      case 'whatsapp':
        return <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />;
      case 'client_added':
        return <UserPlus className="w-3.5 h-3.5 text-blue-600" />;
      case 'meeting_scheduled':
        return <Calendar className="w-3.5 h-3.5 text-purple-600" />;
      case 'site_visit_completed':
        return <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />;
      case 'deal_closed':
        return <Award className="w-3.5 h-3.5 text-emerald-700" />;
      case 'followup_completed':
        return <Clock className="w-3.5 h-3.5 text-teal-600" />;
      default:
        return <ActivityIcon className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  const getActivityBg = (type: ActivityType) => {
    switch (type) {
      case 'call':
        return 'bg-indigo-50 border-indigo-200';
      case 'whatsapp':
        return 'bg-emerald-50 border-emerald-200';
      case 'client_added':
        return 'bg-blue-50 border-blue-200';
      case 'meeting_scheduled':
        return 'bg-purple-50 border-purple-200';
      case 'site_visit_completed':
        return 'bg-amber-50 border-amber-200';
      case 'deal_closed':
        return 'bg-emerald-100/60 border-emerald-300';
      default:
        return 'bg-slate-100 border-slate-200';
    }
  };

  const handleClientClick = (clientId?: string) => {
    if (!clientId) return;
    const client = clients.find((c) => c.id === clientId);
    if (client) {
      setSelectedClientForModal(client);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-subtle p-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <ActivityIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
              Audit Trail & Activity Stream
            </h3>
            <p className="text-xs text-slate-500">
              Live chronological feed of broker interactions, status updates, and logged milestones
            </p>
          </div>
        </div>

        <span className="text-xs text-slate-400">
          Latest {recentActivities.length} logs
        </span>
      </div>

      {/* Timeline List */}
      <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-100 before:z-0">
        {recentActivities.map((act) => (
          <div
            key={act.id}
            className="flex items-start gap-3 relative z-10 group"
          >
            {/* Timeline icon dot */}
            <div
              className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 shadow-sm ${getActivityBg(
                act.type
              )}`}
            >
              {getActivityIcon(act.type)}
            </div>

            {/* Content card */}
            <div className="flex-1 min-w-0 p-3 rounded-lg border border-slate-200/70 bg-white group-hover:bg-slate-50/70 transition-colors">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  {act.title}
                </span>
                <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                  {formatRelativeTime(act.timestamp)}
                </span>
              </div>

              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                {act.description}
              </p>

              {act.clientName && (
                <div className="mt-1.5 pt-1 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">
                    Client:{' '}
                    <button
                      type="button"
                      onClick={() => handleClientClick(act.clientId)}
                      className="text-indigo-600 hover:text-indigo-800 font-medium underline-offset-2 hover:underline"
                    >
                      {act.clientName}
                    </button>
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
