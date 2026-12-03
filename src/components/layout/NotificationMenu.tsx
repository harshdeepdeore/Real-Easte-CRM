import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, Clock, Calendar, CheckCircle2 } from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'alert' | 'meeting' | 'deal';
  read: boolean;
}

export const NotificationMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      title: 'Overdue Follow-up Alert',
      message: 'Amit Verma follow-up was due yesterday for 4 BHK in Kharadi.',
      time: '1h ago',
      type: 'alert',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Upcoming Site Walkthrough',
      message: 'Site visit with Priya Patel at Kolte Patil Life Republic today at 03:30 PM.',
      time: '3h ago',
      type: 'meeting',
      read: false,
    },
    {
      id: 'notif-3',
      title: 'Brokerage Payment Credited',
      message: '₹2,70,000 received for Godrej Hillside unit closed by Manish Agarwal.',
      time: '4h ago',
      type: 'deal',
      read: true,
    },
  ]);

  const menuRef = useRef<HTMLDivElement>(null);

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

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markItemAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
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
        <div className="absolute right-0 mt-1.5 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-[var(--color-surface)] rounded-lg border border-[var(--color-rule)] shadow-[var(--shadow-popover)] z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--color-rule)] flex items-center justify-between bg-[var(--color-surface-subtle)]">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[var(--color-ink)]">Notifications</span>
              {unreadCount > 0 && (
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] tabular-nums">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-xs text-[var(--color-accent)] hover:underline font-medium flex items-center gap-1 whitespace-nowrap"
              >
                <Check className="w-3 h-3" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--color-rule)]">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--color-muted)]">
                No notifications right now.
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => markItemAsRead(n.id)}
                  className={`w-full text-left p-3.5 hover:bg-[var(--color-surface-subtle)] transition-colors flex items-start gap-3 ${
                    !n.read ? 'bg-[var(--color-accent-soft)]/40' : ''
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                      n.type === 'alert'
                        ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
                        : n.type === 'meeting'
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                        : 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                    }`}
                  >
                    {n.type === 'alert' && <Clock className="w-3.5 h-3.5" />}
                    {n.type === 'meeting' && <Calendar className="w-3.5 h-3.5" />}
                    {n.type === 'deal' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-xs truncate ${
                          !n.read
                            ? 'font-semibold text-[var(--color-ink)]'
                            : 'font-medium text-[var(--color-ink-2)]'
                        }`}
                      >
                        {n.title}
                      </p>
                      <span className="text-[11px] text-[var(--color-muted)] tabular-nums shrink-0">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-muted)] mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
