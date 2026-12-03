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

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  requirement: string;
  propertyType: PropertyType;
  preferredLocations: string[];
  budgetMin: number; // in INR
  budgetMax: number; // in INR
  interestLevel: InterestLevel;
  pipelineStage: PipelineStage;
  leadSource: LeadSource;
  notes: string;
  createdAt: string; // ISO string
  lastContactedAt?: string; // ISO string
  nextFollowUpDate?: string; // YYYY-MM-DD
  isPriority?: boolean;
}

export type InteractionType = 'Call' | 'WhatsApp';

export type InteractionOutcome = 
  | 'Connected - Site Visit Scheduled'
  | 'Connected - Sent Requirement & Brochure'
  | 'Connected - Follow-up Requested'
  | 'Call Back Later / Busy'
  | 'Ringing / No Answer'
  | 'Not Interested / Budget Mismatch'
  | 'Wrong Number';

export interface InteractionLog {
  id: string;
  clientId: string;
  clientName: string;
  type: InteractionType;
  outcome: InteractionOutcome;
  notes: string;
  followUpDate?: string;
  followUpTime?: string;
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
  scheduledAt: string; // ISO or human format
  date: string; // YYYY-MM-DD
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
  unitsSold: number;
  propertyTransactionValue: number; // Total Property Price in INR (e.g. ₹1.25 Cr)
  brokeragePercentage: number;      // e.g. 2.0%
  agreedBrokerage: number;          // in INR (e.g. ₹2,50,000)
  brokerageReceived: number;        // in INR (e.g. ₹1,50,000)
  remainingBalance: number;         // in INR (agreed - received)
  dealStatus: DealStatus;           // 'In Progress' | 'Closed' | 'Cancelled'
  paymentStatus: BrokeragePaymentStatus; // 'Pending' | 'Partially Received' | 'Received'
  dealDate: string;                 // YYYY-MM-DD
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
  clientId?: string;
  clientName?: string;
}

export type PeriodFilter = 'week' | 'month' | 'year' | 'custom';

export interface RevenueStats {
  brokerageEarned: number;          // Total received brokerage in period
  pendingBrokerage: number;         // Total pending brokerage balance in period
  dealsClosed: number;              // Count of closed deals in period
  unitsSold: number;                // Total units sold across closed deals in period
  totalTransactionValue: number;    // Gross property transaction value in period
  trendData: {
    period: string;
    brokerage: number;              // In Lakhs or INR
    dealCount: number;
  }[];
}

export interface LeadSourceStat {
  source: LeadSource;
  count: number;
  percentage: number;
  hotLeads: number;
  closedDeals: number;
  totalBrokerage: number;
}
