import type { Database } from '../types/database';
import type {
  Activity,
  ActivityType,
  BrokeragePaymentStatus,
  Client,
  Deal,
  DealStatus,
  FollowUp,
  InteractionLog,
  InteractionOutcome,
  InteractionType,
  InterestLevel,
  LeadSource,
  Meeting,
  PipelineStage,
  PropertyType,
} from '../types/crm';
import {
  formatTimeFromIso,
  getClientDisplayName,
  getLocalDateIso,
} from '../utils/formatters';

type ClientRow = Database['public']['Tables']['clients']['Row'];
type FollowUpRow = Database['public']['Tables']['follow_ups']['Row'];
type MeetingRow = Database['public']['Tables']['meetings']['Row'];
type DealRow = Database['public']['Tables']['deals']['Row'];
type ActivityRow = Database['public']['Tables']['activities']['Row'];
type InteractionRow = Database['public']['Tables']['interaction_logs']['Row'];

export function mapClientRow(row: ClientRow): Client {
  return {
    id: row.id,
    name: row.name || '',
    phone: row.phone,
    email: row.email,
    requirement: row.requirement || '',
    propertyType: (row.property_type as PropertyType) || '2 BHK',
    preferredLocations: row.preferred_locations || [],
    budgetMin: row.budget_min,
    budgetMax: row.budget_max,
    interestLevel: (row.interest_level as InterestLevel) || 'Warm',
    pipelineStage: (row.pipeline_stage as PipelineStage) || 'New',
    leadSource: (row.lead_source as LeadSource) || 'Other',
    notes: row.notes || '',
    createdAt: row.created_at,
    lastContactedAt: row.last_contacted_at,
    nextFollowUpDate: row.next_follow_up_date,
    isPriority: row.is_priority,
  };
}

export function mapFollowUpRow(row: FollowUpRow, clientMap: Map<string, Client>): FollowUp {
  const client = clientMap.get(row.client_id);
  return {
    id: row.id,
    clientId: row.client_id,
    clientName: client ? getClientDisplayName(client) : 'Client',
    clientPhone: client?.phone || '',
    scheduledDate: row.scheduled_date,
    dueTime: row.due_time || '11:00 AM',
    status: (row.status as FollowUp['status']) || 'Pending',
    priority: (row.priority as FollowUp['priority']) || 'Medium',
    note: row.note || '',
    propertyRequirement: row.property_requirement || client?.requirement || '',
  };
}

export function mapMeetingRow(row: MeetingRow, clientMap: Map<string, Client>): Meeting {
  const client = clientMap.get(row.client_id);
  const scheduledDate = new Date(row.scheduled_at);
  return {
    id: row.id,
    clientId: row.client_id,
    clientName: client ? getClientDisplayName(client) : 'Client',
    clientPhone: client?.phone || '',
    propertyName: row.property_name || '',
    location: row.location || '',
    scheduledAt: row.scheduled_at,
    date: isNaN(scheduledDate.getTime()) ? getLocalDateIso() : getLocalDateIso(scheduledDate),
    time: formatTimeFromIso(row.scheduled_at),
    type: (row.meeting_type as Meeting['type']) || 'Site Visit',
    status: (row.status as Meeting['status']) || 'Scheduled',
    notes: row.notes || undefined,
  };
}

export function mapDealRow(row: DealRow, clientMap: Map<string, Client>): Deal {
  const client = clientMap.get(row.client_id);
  return {
    id: row.id,
    dealNumber: row.deal_number,
    clientId: row.client_id,
    clientName: client ? getClientDisplayName(client) : 'Client',
    propertyName: row.property_name || '',
    unitDetails: row.unit_details || '',
    unitsSold: row.units_sold,
    propertyTransactionValue: row.property_transaction_value,
    brokeragePercentage: row.brokerage_percentage,
    agreedBrokerage: row.agreed_brokerage,
    brokerageReceived: row.brokerage_received,
    remainingBalance: row.remaining_balance,
    dealStatus: (row.deal_status as DealStatus) || 'In Progress',
    paymentStatus: (row.payment_status as BrokeragePaymentStatus | null) ?? null,
    dealDate: row.deal_date,
    developerOrSeller: row.developer_or_seller || '',
  };
}

export function mapActivityRow(row: ActivityRow, clientMap: Map<string, Client>): Activity {
  const client = row.client_id ? clientMap.get(row.client_id) : undefined;
  return {
    id: row.id,
    type: (row.activity_type as ActivityType) || 'client_added',
    title: row.title,
    description: row.description || '',
    timestamp: row.occurred_at || row.created_at,
    clientId: row.client_id,
    clientName: client ? getClientDisplayName(client) : undefined,
  };
}

export function mapInteractionRow(
  row: InteractionRow,
  clientMap: Map<string, Client>
): InteractionLog {
  const client = clientMap.get(row.client_id);
  return {
    id: row.id,
    clientId: row.client_id,
    clientName: client ? getClientDisplayName(client) : 'Client',
    type: (row.interaction_type as InteractionType) || 'Call',
    outcome: (row.outcome as InteractionOutcome) || 'Connected',
    notes: row.notes || '',
    followUpDate: row.follow_up_date,
    followUpTime: row.follow_up_time,
    timestamp: row.occurred_at,
  };
}
