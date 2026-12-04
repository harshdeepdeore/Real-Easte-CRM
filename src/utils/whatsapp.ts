import { sanitizePhoneForWhatsApp } from './formatters';

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = sanitizePhoneForWhatsApp(phone);
  const encodedText = encodeURIComponent(message.trim());
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}

export function getClientFollowUpMessage(
  clientName: string,
  agencyOrBrokerName = 'our office',
  requirement = '',
  location = ''
): string {
  const sender = agencyOrBrokerName.trim() || 'our office';
  const greeting = clientName.trim() ? `Hello ${clientName.trim()},` : 'Hello,';
  const reqPart = requirement.trim() ? ` regarding your requirement for ${requirement.trim()}` : '';
  const locPart = location.trim() ? ` in ${location.trim()}` : '';
  return `${greeting} greetings from ${sender}!

Following up${reqPart}${locPart}. Let me know a convenient time for a brief call or site visit.`;
}

export function getMeetingConfirmationMessage(
  clientName: string,
  propertyName: string,
  location: string,
  date: string,
  time: string,
  agencyOrBrokerName = 'our office'
): string {
  const sender = agencyOrBrokerName.trim() || 'our office';
  const greeting = clientName.trim() ? `Hello ${clientName.trim()},` : 'Hello,';
  return `${greeting}

Confirming our scheduled visit with ${sender}:

Property: ${propertyName}
Location: ${location}
Date: ${date}
Time: ${time}

Please let us know if you need directions or wish to reschedule.`;
}
