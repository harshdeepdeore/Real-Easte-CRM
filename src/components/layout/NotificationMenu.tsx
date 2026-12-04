import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useCrm } from '../../context/CrmContext';
import { Bell, Check, Clock, Calendar } from 'lucide-react';

interface LiveNotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'alert' | 'meeting' | 'followup';
  targetPage: 'follow-ups' | 'meetings';
}

export const NotificationMenu: React.FC = () => {
  const {
    overdueFollowUps,
    todayFollowUps,
    todayMeetings,
    setActivePage,
    setFollowUpFilterTab,
    setMeetingsFilter,
  } = useCrm();

  const [isOpen, setIsOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);

  const notifications = useMemo<LiveNotificationItem[]>(() => {
    const items: LiveNotificationItem[] = [];

    overdueFollowUps.slice(0, 3).forEach((fu) => {
      items.push({
        id: `fu-overdue-${fu.id}`,
        title: 'Overdue Follow-up',
        message: `${fu.clientName}${fu.propertyRequirement ? ` · ${fu.propertyRequirement}` : ''}`,
        time: fu.scheduledDate,
        type: 'alert',
        targetPage: 'follow-ups',
      });
    });

    todayMeetings
      .filter((m) => m.status !== 'Completed' && m.status !== 'Cancelled')
      .slice(0, 3)
      .forEach((m) => {
        items.push({
          id: `meeting-today-${m.id}`,
          title: 'Today’s Site Visit',
          message: `${m.clientName} at ${m.propertyName}`,
          time: m.time,
          type: 'meeting',
          targetPage: 'meetings',
        });
      });

    todayFollowUps.slice(0, 2).forEach((fu) => {
      items.push({
        id: `fu-today-${fu.id}`,
        title: 'Follow-up Due Today',
        message: `${fu.clientName}${fu.note ? ` — ${fu.note}` : ''}`,
        time: fu.dueTime,
        type: 'followup',
        targetPage: 'follow-ups',
      });
    });

    return items.slice(0, 6);
  }, [overdueFollowUps, todayFollowUps, todayMeetings]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAllAsRead = () => {
    setReadIds(notifications.map((n) => n.id));
  };

  const handleNotificationClick = (item: LiveNotificationItem) => {
    setReadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    if (item.targetPage === 'meetings') {
      setMeetingsFilter('today');
      setActivePage('meetings');
    } else {
      setFollowUpFilterTab(item.type === 'alert' ? 'overdue' : 'today');
      setActivePage('follow-ups');
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
        aria-expanded={isOpen}
        className="relative w-9 h-9 rounded-lg text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] flex items-center justify-center transition-colors touch-hit"
      >
        <Bell className="w-[18px] h-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[var(--color-danger)] ring-2 ring-[var(--color-surface)]" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-80 max-w-[calc(100vw-2rem)] bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] shadow-[var(--shadow-popover)] z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--color-rule)] flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[var(--color-ink)]">
              Reminders {unreadCount > 0 && `(${unreadCount})`}
            </h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-xs text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] font-medium flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                Mark read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-[var(--color-rule)]">
            {notifications.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-[var(--color-muted)]">
                No pending reminders today.
              </div>
            ) : (
              notifications.map((item) => {
                const isRead = readIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNotificationClick(item)}
                    className={`w-full text-left px-4 py-3 hover:bg-[var(--color-surface-subtle)] transition-colors flex gap-3 ${
                      !isRead ? 'bg-[var(--color-accent-soft)]/35' : ''
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-md shrink-0 flex items-center justify-center mt-0.5 ${
                        item.type === 'alert'
                          ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
                          : item.type === 'meeting'
                          ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                          : 'bg-[var(--color-warn-soft)] text-[var(--color-warn)]'
                      }`}
                    >
                      {item.type === 'alert' && <Clock className="w-3.5 h-3.5" />}
                      {item.type === 'meeting' && <Calendar className="w-3.5 h-3.5" />}
                      {item.type === 'followup' && <Clock className="w-3.5 h-3.5" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-xs ${
                            !isRead
                              ? 'font-semibold text-[var(--color-ink)]'
                              : 'font-medium text-[var(--color-ink-2)]'
                          }`}
                        >
                          {item.title}
                        </p>
                        <span className="text-[11px] text-[var(--color-muted)] shrink-0 tabular-nums">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--color-muted)] mt-0.5 line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
