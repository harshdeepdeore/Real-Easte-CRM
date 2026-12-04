/**
 * Date, phone, client display, and optional INR formatting helpers
 */

export function getLocalDateIso(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetLocalDateIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return getLocalDateIso(d);
}

export function combineLocalDateAndTimeToIso(dateStr: string, timeStr: string): string {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return new Date().toISOString();

  let hours = 11;
  let minutes = 0;
  if (match) {
    hours = Number(match[1]);
    minutes = Number(match[2]);
    const meridiem = match[3]?.toUpperCase();
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
  }

  return new Date(y, m - 1, d, hours, minutes, 0, 0).toISOString();
}

export function formatTimeFromIso(isoStr: string): string {
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return '11:00 AM';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatINR(amount?: number | null, compact = false): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '—';
  }

  if (compact) {
    if (Math.abs(amount) >= 10000000) {
      const cr = amount / 10000000;
      return `₹${cr.toFixed(2).replace(/\.00$/, '')} Cr`;
    }
    if (Math.abs(amount) >= 100000) {
      const lakh = amount / 100000;
      return `₹${lakh.toFixed(2).replace(/\.00$/, '')} L`;
    }
    if (Math.abs(amount) >= 1000) {
      const k = amount / 1000;
      return `₹${k.toFixed(1).replace(/\.0$/, '')} K`;
    }
  }

  const isNegative = amount < 0;
  const absVal = Math.abs(Math.round(amount));
  const s = absVal.toString();

  if (s.length <= 3) {
    return `${isNegative ? '-' : ''}₹${s}`;
  }

  const lastThree = s.substring(s.length - 3);
  const otherNumbers = s.substring(0, s.length - 3);
  const formatted = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;

  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export function formatBudgetRange(min?: number | null, max?: number | null): string {
  const hasMin = min !== null && min !== undefined && min > 0;
  const hasMax = max !== null && max !== undefined && max > 0;
  if (!hasMin && !hasMax) return 'Not specified';
  if (!hasMin) return `Up to ${formatINR(max, true)}`;
  if (!hasMax) return `From ${formatINR(min, true)}`;
  return `${formatINR(min, true)} – ${formatINR(max, true)}`;
}

export function formatPhone(phone: string): string {
  const clean = phone.replace(/\D/g, '');
  if (clean.length === 10) {
    return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
  }
  if (clean.length === 12 && clean.startsWith('91')) {
    return `+91 ${clean.slice(2, 7)} ${clean.slice(7)}`;
  }
  return phone;
}

export function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(-10);
  }
  return digits;
}

export function hasClientName(client: { name?: string | null }): boolean {
  return Boolean(client.name && client.name.trim().length > 0);
}

export function getClientDisplayName(client: { name?: string | null; phone: string }): string {
  if (client.name && client.name.trim().length > 0) {
    return client.name.trim();
  }
  return formatPhone(client.phone);
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  let clean = phone.replace(/\D/g, '');
  if (clean.length === 10) {
    clean = `91${clean}`;
  }
  return clean;
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const dateOnlyMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const d = dateOnlyMatch
      ? new Date(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3]))
      : new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;

    const today = new Date();
    const isToday = d.toDateString() === today.toDateString();

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const isYesterday = d.toDateString() === yesterday.toDateString();

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const isTomorrow = d.toDateString() === tomorrow.toDateString();

    if (isToday) return 'Today';
    if (isYesterday) return 'Yesterday';
    if (isTomorrow) return 'Tomorrow';

    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: d.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
    });
  } catch {
    return dateStr;
  }
}

export function formatRelativeTime(isoStr: string): string {
  try {
    const past = new Date(isoStr).getTime();
    const now = Date.now();
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDisplayDate(isoStr);
  } catch {
    return isoStr;
  }
}
