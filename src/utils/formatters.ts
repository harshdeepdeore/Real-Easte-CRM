/**
 * Indian Rupee (INR) and date formatting utilities tailored for Indian Real Estate
 */

export function formatINR(amount: number, compact = false): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '₹0';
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

  // Standard Indian comma system: 1,23,45,678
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

export function formatBudgetRange(min: number, max: number): string {
  if (!min && !max) return 'Budget not specified';
  if (!min) return `Up to ${formatINR(max, true)}`;
  if (!max) return `From ${formatINR(min, true)}`;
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
    const d = new Date(dateStr);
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
