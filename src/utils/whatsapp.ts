import { sanitizePhoneForWhatsApp } from './formatters';

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = sanitizePhoneForWhatsApp(phone);
  const encodedText = encodeURIComponent(message.trim());
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}

export function getClientFollowUpMessage(
  clientName: string,
  brokerName = 'Prime Realty Partners',
  requirement = '',
  location = ''
): string {
  const greeting = clientName.trim() ? `Hello ${clientName.trim()},` : 'Hello,';
  const reqPart = requirement.trim() ? ` regarding your requirement for ${requirement.trim()}` : '';
  const locPart = location.trim() ? ` in ${location.trim()}` : '';
  return `${greeting} greetings from ${brokerName}! 

I am following up${reqPart}${locPart}. We have received a few verified builder options with attractive payment plans and prime locations.

Would you be available for a brief 2-minute call today to discuss details?`;
}

export function getMeetingConfirmationMessage(
  clientName: string,
  propertyName: string,
  location: string,
  date: string,
  time: string,
  brokerName = 'Prime Realty Partners'
): string {
  return `Hello ${clientName}, 

This is a confirmation message from ${brokerName} for our scheduled site visit:

🏢 Property: ${propertyName}
📍 Location: ${location}
📅 Date: ${date}
⏰ Time: ${time}

Our representative will meet you at the site sales pavilion. Please let us know if you need location coordinates or wish to adjust the schedule.`;
}

export function getBrochureShareMessage(
  clientName: string,
  propertyName: string,
  brokerName = 'Prime Realty Partners'
): string {
  return `Hello ${clientName}, 

Greetings from ${brokerName}! As discussed, sharing the project brochure, floor plans, and pricing sheet for ${propertyName}.

Feel free to review and let me know if you would like to schedule a site walkthrough this weekend!`;
}
