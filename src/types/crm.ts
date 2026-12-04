export type InterestLevel = 'Hot' | 'Warm' | 'Cold' | 'Not Interested';

export type PipelineStage =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Visit Scheduled'
  | 'Visited'
  | 'Negotiation'
  | 'Closed'
  | 'Lost';

export type DealStatus = 'In Progress' | 'Closed' | 'Cancelled';

export type BrokeragePaymentStatus = 'Pending' | 'Partially Received' | 'Received';

export type LeadSource =
  | 'Meta Ads'
  | 'MagicBricks'
  | '99acres'
  | 'Housing.com'
  | 'Referral'
  | 'Walk-in'
  | 'Website'
  | 'Other';

export type PropertyType =
  | '1 BHK'
  | '2 BHK'
  | '3 BHK'
  | '4 BHK / Villa'
  | 'Commercial Office'
  | 'Commercial Showroom'
  | 'Plot';

export interface BrokerProfile {
  brokerName: string;
  agencyName: string;
  reraNumber: string;
  city: string;
  followUpTemplate: string;
  meetingTemplate: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  requirement: string;
  propertyType: PropertyType;
  preferredLocations: string[];
  budgetMin?: number | null; // Optional in INR
  budgetMax?: number | null; // Optional in INR
  interestLevel: InterestLevel;
  pipelineStage: PipelineStage;
  leadSource: LeadSource;
  notes: string;
  createdAt: string; // ISO string
  lastContactedAt?: string | null; // ISO string
  nextFollowUpDate?: string | null; // YYYY-MM-DD
  isPriority?: boolean;
}

export type InteractionType = 'Call' | 'WhatsApp';

export type InteractionOutcome =
  | 'Connected'
  | 'Busy / No Answer'
  | 'Call Back Requested'
  | 'Details Shared'
  | 'Site Visit Scheduled'
  | 'Not Interested';

export interface InteractionLog {
  id: string;
  clientId: string;
  clientName: string;
  type: InteractionType;
  outcome: InteractionOutcome;
  notes: string;
  followUpDate?: string | null;
  followUpTime?: string | null;
  timestamp: string; // ISO string
}

export interface FollowUp {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  scheduledDate: string; // YYYY-MM-DD
  dueTime: string; // e.g. "11:30 AM"
  status: 'Pending' | 'Completed' | 'Overdue';
  priority: 'High' | 'Medium' | 'Low';
  note: string;
  propertyRequirement: string;
}

export interface Meeting {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  propertyName: string;
  location: string;
  scheduledAt: string; // ISO string
  date: string; // Local YYYY-MM-DD
  time: string; // e.g. "03:00 PM"
  type: 'Site Visit' | 'Builder Meeting' | 'Documentation';
  status: 'Scheduled' | 'Confirmed' | 'Completed' | 'Cancelled';
  notes?: string;
}

export interface Deal {
  id: string;
  dealNumber: string;
  clientId: string;
  clientName: string;
  propertyName: string;
  unitDetails: string;
  unitsSold?: number | null;
  propertyTransactionValue?: number | null; // Optional INR
  brokeragePercentage?: number | null;      // Optional %
  agreedBrokerage?: number | null;          // Optional INR
  brokerageReceived?: number | null;        // Optional INR
  remainingBalance?: number | null;         // Optional INR
  dealStatus: DealStatus;
  paymentStatus?: BrokeragePaymentStatus | null; // Optional payment state
  dealDate: string;                         // YYYY-MM-DD
  developerOrSeller: string;
}

export type ActivityType =
  | 'call'
  | 'whatsapp'
  | 'client_added'
  | 'meeting_scheduled'
  | 'site_visit_completed'
  | 'deal_closed'
  | 'followup_completed'
  | 'deal_created';

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string; // ISO string
  clientId?: string | null;
  clientName?: string;
}

export interface LeadSourceStat {
  source: LeadSource;
  count: number;
  percentage: number;
  hotLeads: number;
  closedDeals: number;
}
