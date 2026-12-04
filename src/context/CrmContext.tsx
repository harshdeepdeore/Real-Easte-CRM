import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { Database } from '../types/database';
import {
  mapActivityRow,
  mapClientRow,
  mapDealRow,
  mapFollowUpRow,
  mapInteractionRow,
  mapMeetingRow,
} from '../lib/mappers';
import type {
  Activity,
  Client,
  Deal,
  FollowUp,
  InteractionLog,
  InteractionType,
  InterestLevel,
  LeadSourceStat,
  Meeting,
  PipelineStage,
} from '../types/crm';
import { LEAD_SOURCES } from '../data/mockData';
import {
  combineLocalDateAndTimeToIso,
  formatINR,
  getClientDisplayName,
  getLocalDateIso,
  normalizePhoneDigits,
} from '../utils/formatters';

export type ActivePage =
  | 'dashboard'
  | 'clients'
  | 'follow-ups'
  | 'meetings'
  | 'pipeline'
  | 'deals'
  | 'lead-sources'
  | 'settings';

export type FollowUpTabFilter = 'all' | 'overdue' | 'today' | 'upcoming' | 'completed';
export type MeetingsDateFilter = 'all' | 'today';

interface InteractionModalState {
  client: Client;
  type: InteractionType;
}

export interface AddMeetingInput {
  clientId: string;
  propertyName: string;
  location: string;
  date: string;
  time: string;
  type: Meeting['type'];
  notes?: string;
}

interface CrmContextType {
  // Data
  clients: Client[];
  followUps: FollowUp[];
  meetings: Meeting[];
  deals: Deal[];
  activities: Activity[];
  interactions: InteractionLog[];
  isLoadingData: boolean;

  // Navigation & UI state
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  followUpFilterTab: FollowUpTabFilter;
  setFollowUpFilterTab: (tab: FollowUpTabFilter) => void;
  meetingsFilter: MeetingsDateFilter;
  setMeetingsFilter: (filter: MeetingsDateFilter) => void;
  storageError: string | null;
  clearStorageError: () => void;

  // Search & Filters
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  clientInterestFilter: 'All' | InterestLevel;
  setClientInterestFilter: (filter: 'All' | InterestLevel) => void;
  clientPipelineFilter: 'All' | PipelineStage;
  setClientPipelineFilter: (stage: 'All' | PipelineStage) => void;

  // Modals & Drawers
  isAddClientModalOpen: boolean;
  setIsAddClientModalOpen: (open: boolean) => void;
  selectedClientForModal: Client | null;
  setSelectedClientForModal: (client: Client | null) => void;
  interactionModal: InteractionModalState | null;
  setInteractionModal: (state: InteractionModalState | null) => void;

  // CRUD Actions
  refreshData: () => Promise<void>;
  addClient: (data: Omit<Client, 'id' | 'createdAt'>) => Promise<Client | null>;
  updateClient: (id: string, updates: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  markFollowUpCompleted: (id: string) => Promise<void>;
  addFollowUp: (data: Omit<FollowUp, 'id' | 'status'>) => Promise<void>;
  addMeeting: (data: AddMeetingInput) => Promise<void>;
  updateMeetingStatus: (id: string, status: Meeting['status']) => Promise<void>;
  addDeal: (data: Omit<Deal, 'id' | 'dealNumber'>) => Promise<void>;
  logManualInteraction: (data: Omit<InteractionLog, 'id' | 'timestamp'>) => Promise<void>;

  // Derived / Computed values
  summaryCounts: {
    total: number;
    hot: number;
    warm: number;
    cold: number;
    notInterested: number;
  };
  dailyPriorityClients: Client[];
  todayFollowUps: FollowUp[];
  overdueFollowUps: FollowUp[];
  todayMeetings: Meeting[];
  upcomingMeetings: Meeting[];
  leadSourceStats: LeadSourceStat[];
  recentActivities: Activity[];
  filteredClients: Client[];
}

const CrmContext = createContext<CrmContextType | undefined>(undefined);

export const CrmProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  const [clients, setClients] = useState<Client[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [interactions, setInteractions] = useState<InteractionLog[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);

  // UI state
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [followUpFilterTab, setFollowUpFilterTab] = useState<FollowUpTabFilter>('today');
  const [meetingsFilter, setMeetingsFilter] = useState<MeetingsDateFilter>('all');
  const [storageError, setStorageError] = useState<string | null>(null);
  const clearStorageError = () => setStorageError(null);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [clientInterestFilter, setClientInterestFilter] = useState<'All' | InterestLevel>('All');
  const [clientPipelineFilter, setClientPipelineFilter] = useState<'All' | PipelineStage>('All');

  // Modals
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [selectedClientForModal, setSelectedClientForModal] = useState<Client | null>(null);
  const [interactionModal, setInteractionModal] = useState<InteractionModalState | null>(null);

  const loadBrokerData = useCallback(async () => {
    if (!supabase || !user) {
      setClients([]);
      setFollowUps([]);
      setMeetings([]);
      setDeals([]);
      setActivities([]);
      setInteractions([]);
      setSelectedClientForModal(null);
      setInteractionModal(null);
      setIsAddClientModalOpen(false);
      setActivePage('dashboard');
      setIsLoadingData(false);
      return;
    }

    setIsLoadingData(true);
    setStorageError(null);

    try {
      const [
        clientsRes,
        followUpsRes,
        meetingsRes,
        dealsRes,
        activitiesRes,
        interactionsRes,
      ] = await Promise.all([
        supabase
          .from('clients')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('follow_ups')
          .select('*')
          .eq('user_id', user.id)
          .order('scheduled_date', { ascending: true }),
        supabase
          .from('meetings')
          .select('*')
          .eq('user_id', user.id)
          .order('scheduled_at', { ascending: true }),
        supabase
          .from('deals')
          .select('*')
          .eq('user_id', user.id)
          .order('deal_date', { ascending: false }),
        supabase
          .from('activities')
          .select('*')
          .eq('user_id', user.id)
          .order('occurred_at', { ascending: false })
          .limit(100),
        supabase
          .from('interaction_logs')
          .select('*')
          .eq('user_id', user.id)
          .order('occurred_at', { ascending: false }),
      ]);

      const firstError =
        clientsRes.error ||
        followUpsRes.error ||
        meetingsRes.error ||
        dealsRes.error ||
        activitiesRes.error ||
        interactionsRes.error;

      if (firstError) {
        setStorageError(`Unable to load CRM data: ${firstError.message}`);
        setIsLoadingData(false);
        return;
      }

      const mappedClients = (clientsRes.data || []).map(mapClientRow);
      const clientMap = new Map(mappedClients.map((c) => [c.id, c]));

      setClients(mappedClients);
      setFollowUps((followUpsRes.data || []).map((r) => mapFollowUpRow(r, clientMap)));
      setMeetings((meetingsRes.data || []).map((r) => mapMeetingRow(r, clientMap)));
      setDeals((dealsRes.data || []).map((r) => mapDealRow(r, clientMap)));
      setActivities((activitiesRes.data || []).map((r) => mapActivityRow(r, clientMap)));
      setInteractions((interactionsRes.data || []).map((r) => mapInteractionRow(r, clientMap)));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected error loading CRM data.';
      setStorageError(msg);
    } finally {
      setIsLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    void loadBrokerData();
  }, [loadBrokerData]);

  // Derived: Summary counts
  const summaryCounts = useMemo(() => {
    let hot = 0;
    let warm = 0;
    let cold = 0;
    let notInterested = 0;

    clients.forEach((c) => {
      if (c.interestLevel === 'Hot') hot++;
      else if (c.interestLevel === 'Warm') warm++;
      else if (c.interestLevel === 'Cold') cold++;
      else if (c.interestLevel === 'Not Interested') notInterested++;
    });

    return {
      total: clients.length,
      hot,
      warm,
      cold,
      notInterested,
    };
  }, [clients]);

  // Derived: Today's Priority Clients
  const dailyPriorityClients = useMemo(() => {
    const todayStr = getLocalDateIso();
    return clients
      .filter((c) => {
        if (c.interestLevel === 'Not Interested') return false;
        if (c.isPriority) return true;
        if (c.nextFollowUpDate && c.nextFollowUpDate <= todayStr) return true;
        if (c.interestLevel === 'Hot') return true;
        return false;
      })
      .slice(0, 6);
  }, [clients]);

  // Derived: Follow-ups
  const { todayFollowUps, overdueFollowUps } = useMemo(() => {
    const todayStr = getLocalDateIso();
    const todayList: FollowUp[] = [];
    const overdueList: FollowUp[] = [];

    followUps.forEach((fu) => {
      if (fu.status === 'Completed') return;
      if (fu.scheduledDate < todayStr || fu.status === 'Overdue') {
        overdueList.push(fu);
      } else if (fu.scheduledDate === todayStr) {
        todayList.push(fu);
      }
    });

    return { todayFollowUps: todayList, overdueFollowUps: overdueList };
  }, [followUps]);

  // Derived: Today's & Upcoming Meetings
  const todayMeetings = useMemo(() => {
    const todayStr = getLocalDateIso();
    return [...meetings]
      .filter((m) => m.date === todayStr && m.status !== 'Cancelled')
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  }, [meetings]);

  const upcomingMeetings = useMemo(() => {
    return [...meetings]
      .filter((m) => m.status !== 'Cancelled')
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
      .slice(0, 5);
  }, [meetings]);

  // Derived: Lead source stats (client-focused)
  const leadSourceStats: LeadSourceStat[] = useMemo(() => {
    const totalLeads = clients.length || 1;
    return LEAD_SOURCES.map((source) => {
      const sourceClients = clients.filter((c) => c.leadSource === source);
      const count = sourceClients.length;
      const hotLeads = sourceClients.filter((c) => c.interestLevel === 'Hot').length;
      const clientIds = new Set(sourceClients.map((c) => c.id));
      const closedDeals = deals.filter(
        (d) => clientIds.has(d.clientId) && d.dealStatus === 'Closed'
      ).length;

      return {
        source,
        count,
        percentage: clients.length === 0 ? 0 : Math.round((count / totalLeads) * 100),
        hotLeads,
        closedDeals,
      };
    }).sort((a, b) => b.count - a.count);
  }, [clients, deals]);

  // Derived: Filtered clients
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      if (clientInterestFilter !== 'All' && c.interestLevel !== clientInterestFilter) {
        return false;
      }
      if (clientPipelineFilter !== 'All' && c.pipelineStage !== clientPipelineFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const queryDigits = normalizePhoneDigits(searchQuery);
        const matchesName = (c.name || '').toLowerCase().includes(query);
        const clientDigits = normalizePhoneDigits(c.phone);
        const matchesPhone =
          c.phone.includes(query) ||
          (queryDigits.length > 0 && clientDigits.includes(queryDigits));
        const matchesReq = (c.requirement || '').toLowerCase().includes(query);
        const matchesLoc = c.preferredLocations.some((loc) =>
          loc.toLowerCase().includes(query)
        );
        const matchesSource = c.leadSource.toLowerCase().includes(query);
        return matchesName || matchesPhone || matchesReq || matchesLoc || matchesSource;
      }
      return true;
    });
  }, [clients, clientInterestFilter, clientPipelineFilter, searchQuery]);

  // Derived: Recent activities
  const recentActivities = useMemo(() => {
    return [...activities]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 12);
  }, [activities]);

  // CRUD: Add Client
  const addClient = async (data: Omit<Client, 'id' | 'createdAt'>): Promise<Client | null> => {
    if (!supabase || !user) return null;

    const nowIso = new Date().toISOString();
    const { data: insertedRow, error } = await supabase
      .from('clients')
      .insert({
        user_id: user.id,
        name: data.name.trim(),
        phone: data.phone,
        email: data.email || null,
        requirement: data.requirement.trim(),
        property_type: data.propertyType,
        preferred_locations: data.preferredLocations,
        budget_min: data.budgetMin ?? null,
        budget_max: data.budgetMax ?? null,
        interest_level: data.interestLevel,
        pipeline_stage: data.pipelineStage || 'New',
        lead_source: data.leadSource,
        notes: data.notes.trim(),
        last_contacted_at: nowIso,
        next_follow_up_date: data.nextFollowUpDate || null,
        is_priority: Boolean(data.isPriority),
      })
      .select('*')
      .single();

    if (error || !insertedRow) {
      setStorageError(`Could not save client: ${error?.message || 'Unknown error'}`);
      return null;
    }

    const newClient = mapClientRow(insertedRow);
    const displayName = getClientDisplayName(newClient);
    setClients((prev) => [newClient, ...prev]);

    const reqPart = newClient.requirement ? ` for ${newClient.requirement}` : '';
    const locPart =
      newClient.preferredLocations.length > 0
        ? ` (${newClient.preferredLocations.join(', ')})`
        : '';

    const { data: actRow } = await supabase
      .from('activities')
      .insert({
        user_id: user.id,
        client_id: newClient.id,
        activity_type: 'client_added',
        title: 'New Client Added',
        description: `${displayName} added${reqPart}${locPart} via ${newClient.leadSource}.`,
        occurred_at: nowIso,
      })
      .select('*')
      .single();

    if (actRow) {
      const tempMap = new Map([[newClient.id, newClient]]);
      setActivities((prev) => [mapActivityRow(actRow, tempMap), ...prev]);
    }

    if (newClient.nextFollowUpDate) {
      const { data: fuRow } = await supabase
        .from('follow_ups')
        .insert({
          user_id: user.id,
          client_id: newClient.id,
          scheduled_date: newClient.nextFollowUpDate,
          due_time: '11:00 AM',
          status: 'Pending',
          priority: newClient.interestLevel === 'Hot' ? 'High' : 'Medium',
          note: newClient.requirement
            ? `Follow-up for ${newClient.requirement}`
            : 'Initial follow-up call',
          property_requirement: newClient.requirement || 'Not specified',
        })
        .select('*')
        .single();

      if (fuRow) {
        const tempMap = new Map([[newClient.id, newClient]]);
        setFollowUps((prev) => [mapFollowUpRow(fuRow, tempMap), ...prev]);
      }
    }

    return newClient;
  };

  // CRUD: Update Client
  const updateClient = async (id: string, updates: Partial<Client>): Promise<void> => {
    if (!supabase || !user) return;

    const existing = clients.find((c) => c.id === id);
    if (!existing) return;

    const dbPayload: Database['public']['Tables']['clients']['Update'] = {};
    if (updates.name !== undefined) dbPayload.name = updates.name;
    if (updates.phone !== undefined) dbPayload.phone = updates.phone;
    if (updates.email !== undefined) dbPayload.email = updates.email || null;
    if (updates.requirement !== undefined) dbPayload.requirement = updates.requirement;
    if (updates.propertyType !== undefined) dbPayload.property_type = updates.propertyType;
    if (updates.preferredLocations !== undefined)
      dbPayload.preferred_locations = updates.preferredLocations;
    if (updates.budgetMin !== undefined) dbPayload.budget_min = updates.budgetMin;
    if (updates.budgetMax !== undefined) dbPayload.budget_max = updates.budgetMax;
    if (updates.interestLevel !== undefined) dbPayload.interest_level = updates.interestLevel;
    if (updates.pipelineStage !== undefined) dbPayload.pipeline_stage = updates.pipelineStage;
    if (updates.leadSource !== undefined) dbPayload.lead_source = updates.leadSource;
    if (updates.notes !== undefined) dbPayload.notes = updates.notes;
    if (updates.lastContactedAt !== undefined)
      dbPayload.last_contacted_at = updates.lastContactedAt;
    if (updates.nextFollowUpDate !== undefined)
      dbPayload.next_follow_up_date = updates.nextFollowUpDate || null;
    if (updates.isPriority !== undefined) dbPayload.is_priority = updates.isPriority;

    const { data: updatedRow, error } = await supabase
      .from('clients')
      .update(dbPayload)
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*')
      .single();

    if (error || !updatedRow) {
      setStorageError(`Could not update client: ${error?.message || 'Unknown error'}`);
      return;
    }

    const updatedClient = mapClientRow(updatedRow);
    setClients((prev) => prev.map((c) => (c.id === id ? updatedClient : c)));
    setSelectedClientForModal((prev) => (prev && prev.id === id ? updatedClient : prev));

    if (updates.name !== undefined || updates.phone !== undefined) {
      const displayName = getClientDisplayName(updatedClient);
      setFollowUps((prev) =>
        prev.map((fu) =>
          fu.clientId === id
            ? { ...fu, clientName: displayName, clientPhone: updatedClient.phone }
            : fu
        )
      );
      setMeetings((prev) =>
        prev.map((m) =>
          m.clientId === id
            ? { ...m, clientName: displayName, clientPhone: updatedClient.phone }
            : m
        )
      );
      setDeals((prev) =>
        prev.map((d) => (d.clientId === id ? { ...d, clientName: displayName } : d))
      );
      setActivities((prev) =>
        prev.map((a) => (a.clientId === id ? { ...a, clientName: displayName } : a))
      );
      setInteractions((prev) =>
        prev.map((i) => (i.clientId === id ? { ...i, clientName: displayName } : i))
      );
    }
  };

  // CRUD: Delete Client (cascades in DB)
  const deleteClient = async (id: string): Promise<void> => {
    if (!supabase || !user) return;

    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      setStorageError(`Could not delete client: ${error.message}`);
      return;
    }

    setClients((prev) => prev.filter((c) => c.id !== id));
    setFollowUps((prev) => prev.filter((fu) => fu.clientId !== id));
    setMeetings((prev) => prev.filter((m) => m.clientId !== id));
    setDeals((prev) => prev.filter((d) => d.clientId !== id));
    setActivities((prev) => prev.filter((a) => a.clientId !== id));
    setInteractions((prev) => prev.filter((i) => i.clientId !== id));
    setSelectedClientForModal((prev) => (prev && prev.id === id ? null : prev));
  };

  // CRUD: Mark Follow-up Completed
  const markFollowUpCompleted = async (id: string): Promise<void> => {
    if (!supabase || !user) return;
    const followUp = followUps.find((fu) => fu.id === id);
    if (!followUp) return;

    const { error } = await supabase
      .from('follow_ups')
      .update({ status: 'Completed' })
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      setStorageError(`Could not update follow-up: ${error.message}`);
      return;
    }

    setFollowUps((prev) =>
      prev.map((fu) => (fu.id === id ? { ...fu, status: 'Completed' } : fu))
    );

    const { data: actRow } = await supabase
      .from('activities')
      .insert({
        user_id: user.id,
        client_id: followUp.clientId,
        activity_type: 'followup_completed',
        title: 'Follow-up Marked Completed',
        description: `Completed follow-up with ${followUp.clientName}: "${followUp.note}"`,
        occurred_at: new Date().toISOString(),
      })
      .select('*')
      .single();

    if (actRow) {
      const clientMap = new Map(clients.map((c) => [c.id, c]));
      setActivities((prev) => [mapActivityRow(actRow, clientMap), ...prev]);
    }
  };

  // CRUD: Add Follow-up
  const addFollowUp = async (data: Omit<FollowUp, 'id' | 'status'>): Promise<void> => {
    if (!supabase || !user) return;

    const { data: insertedRow, error } = await supabase
      .from('follow_ups')
      .insert({
        user_id: user.id,
        client_id: data.clientId,
        scheduled_date: data.scheduledDate,
        due_time: data.dueTime,
        status: 'Pending',
        priority: data.priority,
        note: data.note,
        property_requirement: data.propertyRequirement,
      })
      .select('*')
      .single();

    if (error || !insertedRow) {
      setStorageError(`Could not schedule follow-up: ${error?.message || 'Unknown error'}`);
      return;
    }

    const clientMap = new Map(clients.map((c) => [c.id, c]));
    setFollowUps((prev) => [mapFollowUpRow(insertedRow, clientMap), ...prev]);

    const targetClient = clientMap.get(data.clientId);
    if (
      targetClient &&
      (!targetClient.nextFollowUpDate || data.scheduledDate < targetClient.nextFollowUpDate)
    ) {
      await updateClient(data.clientId, { nextFollowUpDate: data.scheduledDate });
    }
  };

  // CRUD: Add Meeting / Site Visit
  const addMeeting = async (data: AddMeetingInput): Promise<void> => {
    if (!supabase || !user) return;

    const client = clients.find((c) => c.id === data.clientId);
    if (!client) return;

    const scheduledAtIso = combineLocalDateAndTimeToIso(data.date, data.time);

    const { data: insertedRow, error } = await supabase
      .from('meetings')
      .insert({
        user_id: user.id,
        client_id: data.clientId,
        property_name: data.propertyName.trim(),
        location: data.location.trim(),
        scheduled_at: scheduledAtIso,
        meeting_type: data.type,
        status: 'Scheduled',
        notes: (data.notes || '').trim(),
      })
      .select('*')
      .single();

    if (error || !insertedRow) {
      setStorageError(`Could not schedule visit: ${error?.message || 'Unknown error'}`);
      return;
    }

    const clientMap = new Map(clients.map((c) => [c.id, c]));
    const newMeeting = mapMeetingRow(insertedRow, clientMap);
    setMeetings((prev) => [...prev, newMeeting]);

    const displayName = getClientDisplayName(client);
    const { data: actRow } = await supabase
      .from('activities')
      .insert({
        user_id: user.id,
        client_id: data.clientId,
        activity_type: 'meeting_scheduled',
        title: `${data.type} Scheduled`,
        description: `${displayName} · ${data.propertyName.trim()} (${data.location.trim()}) on ${data.date} at ${data.time}.`,
        occurred_at: new Date().toISOString(),
      })
      .select('*')
      .single();

    if (actRow) {
      setActivities((prev) => [mapActivityRow(actRow, clientMap), ...prev]);
    }
  };

  // CRUD: Update Meeting Status
  const updateMeetingStatus = async (id: string, status: Meeting['status']): Promise<void> => {
    if (!supabase || !user) return;
    const meeting = meetings.find((m) => m.id === id);
    if (!meeting) return;

    const { error } = await supabase
      .from('meetings')
      .update({ status })
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      setStorageError(`Could not update meeting: ${error.message}`);
      return;
    }

    setMeetings((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m))
    );

    if (status === 'Completed') {
      const { data: actRow } = await supabase
        .from('activities')
        .insert({
          user_id: user.id,
          client_id: meeting.clientId,
          activity_type: 'site_visit_completed',
          title: 'Site Visit Completed',
          description: `Visit completed at ${meeting.propertyName} with ${meeting.clientName}.`,
          occurred_at: new Date().toISOString(),
        })
        .select('*')
        .single();

      if (actRow) {
        const clientMap = new Map(clients.map((c) => [c.id, c]));
        setActivities((prev) => [mapActivityRow(actRow, clientMap), ...prev]);
      }
    }
  };

  // CRUD: Add Deal (optional financials)
  const addDeal = async (data: Omit<Deal, 'id' | 'dealNumber'>): Promise<void> => {
    if (!supabase || !user) return;

    const dealNumber = `DL-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;

    const { data: insertedRow, error } = await supabase
      .from('deals')
      .insert({
        user_id: user.id,
        client_id: data.clientId,
        deal_number: dealNumber,
        property_name: data.propertyName,
        unit_details: data.unitDetails,
        units_sold: data.unitsSold ?? null,
        property_transaction_value: data.propertyTransactionValue ?? null,
        brokerage_percentage: data.brokeragePercentage ?? null,
        agreed_brokerage: data.agreedBrokerage ?? null,
        brokerage_received: data.brokerageReceived ?? null,
        remaining_balance: data.remainingBalance ?? null,
        deal_status: data.dealStatus,
        payment_status: data.paymentStatus ?? null,
        deal_date: data.dealDate,
        developer_or_seller: data.developerOrSeller,
      })
      .select('*')
      .single();

    if (error || !insertedRow) {
      setStorageError(`Could not save deal: ${error?.message || 'Unknown error'}`);
      return;
    }

    const clientMap = new Map(clients.map((c) => [c.id, c]));
    const newDeal = mapDealRow(insertedRow, clientMap);
    setDeals((prev) => [newDeal, ...prev]);

    const valNote =
      newDeal.propertyTransactionValue !== null && newDeal.propertyTransactionValue !== undefined
        ? ` · ${formatINR(newDeal.propertyTransactionValue, true)}`
        : '';

    const { data: actRow } = await supabase
      .from('activities')
      .insert({
        user_id: user.id,
        client_id: newDeal.clientId,
        activity_type: newDeal.dealStatus === 'Closed' ? 'deal_closed' : 'deal_created',
        title: newDeal.dealStatus === 'Closed' ? 'Deal Closed' : 'Deal Logged',
        description: `${newDeal.clientName} - ${newDeal.propertyName}${
          newDeal.unitDetails ? ` (${newDeal.unitDetails})` : ''
        }${valNote}`,
        occurred_at: new Date().toISOString(),
      })
      .select('*')
      .single();

    if (actRow) {
      setActivities((prev) => [mapActivityRow(actRow, clientMap), ...prev]);
    }
  };

  // CRUD: Manual Interaction Log (Call / WhatsApp)
  const logManualInteraction = async (
    data: Omit<InteractionLog, 'id' | 'timestamp'>
  ): Promise<void> => {
    if (!supabase || !user) return;

    const client = clients.find((c) => c.id === data.clientId);
    const displayName = client ? getClientDisplayName(client) : data.clientName;
    const nowIso = new Date().toISOString();

    const { data: insertedLog, error } = await supabase
      .from('interaction_logs')
      .insert({
        user_id: user.id,
        client_id: data.clientId,
        interaction_type: data.type,
        outcome: data.outcome,
        notes: data.notes,
        follow_up_date: data.followUpDate || null,
        follow_up_time: data.followUpTime || null,
        occurred_at: nowIso,
      })
      .select('*')
      .single();

    if (error || !insertedLog) {
      setStorageError(`Could not log interaction: ${error?.message || 'Unknown error'}`);
      return;
    }

    const clientMap = new Map(clients.map((c) => [c.id, c]));
    setInteractions((prev) => [mapInteractionRow(insertedLog, clientMap), ...prev]);

    await updateClient(data.clientId, {
      lastContactedAt: nowIso,
      ...(data.followUpDate ? { nextFollowUpDate: data.followUpDate } : {}),
    });

    const noteText = data.notes ? ` — ${data.notes}` : '';
    const followUpText = data.followUpDate
      ? ` Follow-up: ${data.followUpDate}${data.followUpTime ? ` at ${data.followUpTime}` : ''}.`
      : '';

    const { data: actRow } = await supabase
      .from('activities')
      .insert({
        user_id: user.id,
        client_id: data.clientId,
        activity_type: data.type === 'Call' ? 'call' : 'whatsapp',
        title: `${data.type}: ${data.outcome}`,
        description: `${displayName}${noteText}${followUpText}`,
        occurred_at: nowIso,
      })
      .select('*')
      .single();

    if (actRow) {
      setActivities((prev) => [mapActivityRow(actRow, clientMap), ...prev]);
    }

    if (data.followUpDate) {
      const { data: fuRow } = await supabase
        .from('follow_ups')
        .insert({
          user_id: user.id,
          client_id: data.clientId,
          scheduled_date: data.followUpDate,
          due_time: data.followUpTime || '11:00 AM',
          status: 'Pending',
          priority: 'High',
          note: data.notes
            ? `${data.outcome}: ${data.notes}`
            : `Follow-up after ${data.type.toLowerCase()} (${data.outcome})`,
          property_requirement: client?.requirement || 'Not specified',
        })
        .select('*')
        .single();

      if (fuRow) {
        setFollowUps((prev) => [mapFollowUpRow(fuRow, clientMap), ...prev]);
      }
    }
  };

  return (
    <CrmContext.Provider
      value={{
        clients,
        followUps,
        meetings,
        deals,
        activities,
        interactions,
        isLoadingData,
        activePage,
        setActivePage,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileMenuOpen,
        setMobileMenuOpen,
        followUpFilterTab,
        setFollowUpFilterTab,
        meetingsFilter,
        setMeetingsFilter,
        storageError,
        clearStorageError,
        searchQuery,
        setSearchQuery,
        clientInterestFilter,
        setClientInterestFilter,
        clientPipelineFilter,
        setClientPipelineFilter,
        isAddClientModalOpen,
        setIsAddClientModalOpen,
        selectedClientForModal,
        setSelectedClientForModal,
        interactionModal,
        setInteractionModal,
        refreshData: loadBrokerData,
        addClient,
        updateClient,
        deleteClient,
        markFollowUpCompleted,
        addFollowUp,
        addMeeting,
        updateMeetingStatus,
        addDeal,
        logManualInteraction,
        summaryCounts,
        dailyPriorityClients,
        todayFollowUps,
        overdueFollowUps,
        todayMeetings,
        upcomingMeetings,
        leadSourceStats,
        recentActivities,
        filteredClients,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export const useCrm = () => {
  const context = useContext(CrmContext);
  if (!context) {
    throw new Error('useCrm must be used within a CrmProvider');
  }
  return context;
};
