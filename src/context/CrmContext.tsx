import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import type {
  Client,
  FollowUp,
  Meeting,
  Deal,
  Activity,
  InteractionLog,
  PeriodFilter,
  RevenueStats,
  LeadSourceStat,
  InterestLevel,
  PipelineStage,
  LeadSource,
  InteractionType,
} from '../types/crm';
import {
  INITIAL_CLIENTS,
  INITIAL_FOLLOW_UPS,
  INITIAL_MEETINGS,
  INITIAL_DEALS,
  INITIAL_ACTIVITIES,
  LEAD_SOURCES,
} from '../data/mockData';
import { getClientDisplayName, normalizePhoneDigits } from '../utils/formatters';

type ActivePage =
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

interface CrmContextType {
  // Data
  clients: Client[];
  followUps: FollowUp[];
  meetings: Meeting[];
  deals: Deal[];
  activities: Activity[];
  interactions: InteractionLog[];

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
  periodFilter: PeriodFilter;
  setPeriodFilter: (period: PeriodFilter) => void;
  customDateRange: { start: string; end: string };
  setCustomDateRange: (range: { start: string; end: string }) => void;

  // Modals & Drawers
  isAddClientModalOpen: boolean;
  setIsAddClientModalOpen: (open: boolean) => void;
  selectedClientForModal: Client | null;
  setSelectedClientForModal: (client: Client | null) => void;
  interactionModal: InteractionModalState | null;
  setInteractionModal: (state: InteractionModalState | null) => void;

  // CRUD Actions
  addClient: (data: Omit<Client, 'id' | 'createdAt'>) => Client;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  markFollowUpCompleted: (id: string) => void;
  addFollowUp: (data: Omit<FollowUp, 'id' | 'status'>) => void;
  updateMeetingStatus: (id: string, status: Meeting['status']) => void;
  addDeal: (data: Omit<Deal, 'id' | 'dealNumber'>) => void;
  logManualInteraction: (data: Omit<InteractionLog, 'id' | 'timestamp'>) => void;
  simulateMockLeadInflux: () => void;
  resetToMockData: () => void;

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
  revenueStats: RevenueStats;
  leadSourceStats: LeadSourceStat[];
  recentActivities: Activity[];
  filteredClients: Client[];
}

const CrmContext = createContext<CrmContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CLIENTS: 'crm_clients_v2',
  FOLLOW_UPS: 'crm_follow_ups_v2',
  MEETINGS: 'crm_meetings_v2',
  DEALS: 'crm_deals_v2',
  ACTIVITIES: 'crm_activities_v2',
  INTERACTIONS: 'crm_interactions_v2',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, data: T): string | null {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return null;
  } catch (err) {
    console.error(`Failed to save to localStorage [${key}]:`, err);
    return 'Could not save changes to browser storage. Your browser storage may be full or restricted.';
  }
}

export const CrmProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Primary state backed by localStorage
  const [clients, setClients] = useState<Client[]>(() =>
    loadFromStorage(STORAGE_KEYS.CLIENTS, INITIAL_CLIENTS)
  );
  const [followUps, setFollowUps] = useState<FollowUp[]>(() =>
    loadFromStorage(STORAGE_KEYS.FOLLOW_UPS, INITIAL_FOLLOW_UPS)
  );
  const [meetings, setMeetings] = useState<Meeting[]>(() =>
    loadFromStorage(STORAGE_KEYS.MEETINGS, INITIAL_MEETINGS)
  );
  const [deals, setDeals] = useState<Deal[]>(() =>
    loadFromStorage(STORAGE_KEYS.DEALS, INITIAL_DEALS)
  );
  const [activities, setActivities] = useState<Activity[]>(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES)
  );
  const [interactions, setInteractions] = useState<InteractionLog[]>(() =>
    loadFromStorage(STORAGE_KEYS.INTERACTIONS, [])
  );

  // UI state
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [followUpFilterTab, setFollowUpFilterTab] = useState<FollowUpTabFilter>('today');
  const [meetingsFilter, setMeetingsFilter] = useState<MeetingsDateFilter>('all');
  const [storageError, setStorageError] = useState<string | null>(null);
  const clearStorageError = () => setStorageError(null);

  // Sync to localStorage
  useEffect(() => {
    const err = saveToStorage(STORAGE_KEYS.CLIENTS, clients);
    if (err) setStorageError(err);
  }, [clients]);
  useEffect(() => {
    const err = saveToStorage(STORAGE_KEYS.FOLLOW_UPS, followUps);
    if (err) setStorageError(err);
  }, [followUps]);
  useEffect(() => {
    const err = saveToStorage(STORAGE_KEYS.MEETINGS, meetings);
    if (err) setStorageError(err);
  }, [meetings]);
  useEffect(() => {
    const err = saveToStorage(STORAGE_KEYS.DEALS, deals);
    if (err) setStorageError(err);
  }, [deals]);
  useEffect(() => {
    const err = saveToStorage(STORAGE_KEYS.ACTIVITIES, activities);
    if (err) setStorageError(err);
  }, [activities]);
  useEffect(() => {
    const err = saveToStorage(STORAGE_KEYS.INTERACTIONS, interactions);
    if (err) setStorageError(err);
  }, [interactions]);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [clientInterestFilter, setClientInterestFilter] = useState<'All' | InterestLevel>('All');
  const [clientPipelineFilter, setClientPipelineFilter] = useState<'All' | PipelineStage>('All');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('month');
  const [customDateRange, setCustomDateRange] = useState({
    start: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  // Modals
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [selectedClientForModal, setSelectedClientForModal] = useState<Client | null>(null);
  const [interactionModal, setInteractionModal] = useState<InteractionModalState | null>(null);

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
    const todayStr = new Date().toISOString().split('T')[0];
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
    const todayStr = new Date().toISOString().split('T')[0];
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
    const todayStr = new Date().toISOString().split('T')[0];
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

  // Derived: Revenue & Deals based strictly on selected PeriodFilter
  const revenueStats: RevenueStats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    // Calculate start boundary for filter
    let periodStart = new Date();
    if (periodFilter === 'week') {
      periodStart.setDate(now.getDate() - 7);
    } else if (periodFilter === 'month') {
      periodStart.setMonth(now.getMonth() - 1);
    } else if (periodFilter === 'year') {
      periodStart.setFullYear(now.getFullYear() - 1);
    } else if (periodFilter === 'custom') {
      periodStart = new Date(customDateRange.start);
    }

    const startStr = periodStart.toISOString().split('T')[0];
    const endStr = periodFilter === 'custom' ? customDateRange.end : todayStr;

    // Filter deals falling within the date window
    const periodDeals = deals.filter((d) => {
      return d.dealDate >= startStr && d.dealDate <= endStr;
    });

    let brokerageEarned = 0;
    let pendingBrokerage = 0;
    let dealsClosed = 0;
    let unitsSold = 0;
    let totalTransactionValue = 0;

    periodDeals.forEach((d) => {
      if (d.dealStatus !== 'Cancelled') {
        brokerageEarned += d.brokerageReceived;
        pendingBrokerage += d.remainingBalance;
        totalTransactionValue += d.propertyTransactionValue;
      }
      if (d.dealStatus === 'Closed') {
        dealsClosed++;
        unitsSold += d.unitsSold || 1;
      }
    });

    // Generate trend data based on period
    let trendData: { period: string; brokerage: number; dealCount: number }[] = [];

    if (periodFilter === 'week') {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      trendData = days.map((day, idx) => ({
        period: day,
        brokerage: idx === 1 ? 2.7 : idx === 4 ? 3.0 : idx === 6 ? 6.27 : 0.8,
        dealCount: idx === 1 || idx === 4 || idx === 6 ? 1 : 0,
      }));
    } else if (periodFilter === 'month') {
      trendData = [
        { period: 'Week 1', brokerage: 2.8, dealCount: 1 },
        { period: 'Week 2', brokerage: 4.8, dealCount: 1 },
        { period: 'Week 3', brokerage: 6.27, dealCount: 1 },
        { period: 'Week 4', brokerage: 3.0, dealCount: 1 },
      ];
    } else {
      trendData = [
        { period: 'Q1', brokerage: 8.5, dealCount: 3 },
        { period: 'Q2', brokerage: 12.4, dealCount: 4 },
        { period: 'Q3', brokerage: 9.8, dealCount: 3 },
        { period: 'Q4', brokerage: 16.77, dealCount: 5 },
      ];
    }

    return {
      brokerageEarned,
      pendingBrokerage,
      dealsClosed,
      unitsSold,
      totalTransactionValue,
      trendData,
    };
  }, [deals, periodFilter, customDateRange]);

  // Derived: Lead source stats
  const leadSourceStats: LeadSourceStat[] = useMemo(() => {
    const totalLeads = clients.length || 1;
    return LEAD_SOURCES.map((source) => {
      const sourceClients = clients.filter((c) => c.leadSource === source);
      const count = sourceClients.length;
      const hotLeads = sourceClients.filter((c) => c.interestLevel === 'Hot').length;

      // Closed deals for clients of this source
      const clientIds = new Set(sourceClients.map((c) => c.id));
      const sourceDeals = deals.filter(
        (d) => clientIds.has(d.clientId) && d.dealStatus === 'Closed'
      );
      const closedDeals = sourceDeals.length;
      const totalBrokerage = sourceDeals.reduce((sum, d) => sum + d.brokerageReceived, 0);

      return {
        source,
        count,
        percentage: Math.round((count / totalLeads) * 100),
        hotLeads,
        closedDeals,
        totalBrokerage,
      };
    }).sort((a, b) => b.count - a.count);
  }, [clients, deals]);

  // Derived: Filtered clients for Clients Page
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      // Interest filter
      if (clientInterestFilter !== 'All' && c.interestLevel !== clientInterestFilter) {
        return false;
      }
      // Pipeline filter
      if (clientPipelineFilter !== 'All' && c.pipelineStage !== clientPipelineFilter) {
        return false;
      }
      // Search query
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
      .slice(0, 10);
  }, [activities]);

  // Actions
  const addClient = (data: Omit<Client, 'id' | 'createdAt'>): Client => {
    const newClient: Client = {
      ...data,
      id: `client-${Date.now()}`,
      createdAt: new Date().toISOString(),
      lastContactedAt: new Date().toISOString(),
    };

    const displayName = getClientDisplayName(newClient);

    setClients((prev) => [newClient, ...prev]);

    // Log Activity
    const reqPart = newClient.requirement.trim() ? ` for ${newClient.requirement.trim()}` : '';
    const locPart =
      newClient.preferredLocations.length > 0
        ? ` (${newClient.preferredLocations.join(', ')})`
        : '';

    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      type: 'client_added',
      title: 'New Client Added',
      description: `${displayName} added${reqPart}${locPart} via ${newClient.leadSource}.`,
      timestamp: new Date().toISOString(),
      clientId: newClient.id,
      clientName: displayName,
    };
    setActivities((prev) => [newActivity, ...prev]);

    // If nextFollowUpDate was set, create a follow up
    if (newClient.nextFollowUpDate) {
      const newFollowUp: FollowUp = {
        id: `fu-${Date.now()}`,
        clientId: newClient.id,
        clientName: displayName,
        clientPhone: newClient.phone,
        scheduledDate: newClient.nextFollowUpDate,
        dueTime: '11:00 AM',
        status: 'Pending',
        priority: newClient.interestLevel === 'Hot' ? 'High' : 'Medium',
        note: newClient.requirement.trim()
          ? `Follow-up for ${newClient.requirement.trim()}`
          : 'Initial follow-up call',
        propertyRequirement: newClient.requirement.trim() || 'Not specified',
      };
      setFollowUps((prev) => [newFollowUp, ...prev]);
    }

    return newClient;
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    const existing = clients.find((c) => c.id === id);
    const updated = existing ? { ...existing, ...updates } : null;

    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );

    setSelectedClientForModal((prev) =>
      prev && prev.id === id ? { ...prev, ...updates } : prev
    );

    if (updated && (updates.name !== undefined || updates.phone !== undefined)) {
      const displayName = getClientDisplayName(updated);
      setFollowUps((prev) =>
        prev.map((fu) =>
          fu.clientId === id
            ? { ...fu, clientName: displayName, clientPhone: updated.phone }
            : fu
        )
      );
      setMeetings((prev) =>
        prev.map((m) =>
          m.clientId === id
            ? { ...m, clientName: displayName, clientPhone: updated.phone }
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

  const deleteClient = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
    setSelectedClientForModal((prev) => (prev && prev.id === id ? null : prev));
  };

  const markFollowUpCompleted = (id: string) => {
    const followUp = followUps.find((fu) => fu.id === id);
    if (!followUp) return;

    setFollowUps((prev) =>
      prev.map((fu) => (fu.id === id ? { ...fu, status: 'Completed' } : fu))
    );

    // Log activity
    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      type: 'followup_completed',
      title: 'Follow-up Marked Completed',
      description: `Completed scheduled follow-up with ${followUp.clientName}: "${followUp.note}"`,
      timestamp: new Date().toISOString(),
      clientId: followUp.clientId,
      clientName: followUp.clientName,
    };
    setActivities((prev) => [newActivity, ...prev]);
  };

  const addFollowUp = (data: Omit<FollowUp, 'id' | 'status'>) => {
    const newFollowUp: FollowUp = {
      ...data,
      id: `fu-${Date.now()}`,
      status: 'Pending',
    };
    setFollowUps((prev) => [newFollowUp, ...prev]);
  };

  const updateMeetingStatus = (id: string, status: Meeting['status']) => {
    setMeetings((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m))
    );

    const meeting = meetings.find((m) => m.id === id);
    if (meeting && status === 'Completed') {
      const newActivity: Activity = {
        id: `act-${Date.now()}`,
        type: 'site_visit_completed',
        title: 'Site Visit Completed',
        description: `Site visit completed at ${meeting.propertyName} with ${meeting.clientName}.`,
        timestamp: new Date().toISOString(),
        clientId: meeting.clientId,
        clientName: meeting.clientName,
      };
      setActivities((prev) => [newActivity, ...prev]);
    }
  };

  const addDeal = (data: Omit<Deal, 'id' | 'dealNumber'>) => {
    const dealNumber = `DL-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newDeal: Deal = {
      ...data,
      id: `deal-${Date.now()}`,
      dealNumber,
    };
    setDeals((prev) => [newDeal, ...prev]);

    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      type: newDeal.dealStatus === 'Closed' ? 'deal_closed' : 'deal_created',
      title: newDeal.dealStatus === 'Closed' ? 'Deal Closed & Logged' : 'New Deal In Progress',
      description: `${newDeal.clientName} - ${newDeal.propertyName} (${newDeal.unitDetails}). Brokerage: ₹${newDeal.agreedBrokerage.toLocaleString('en-IN')}`,
      timestamp: new Date().toISOString(),
      clientId: newDeal.clientId,
      clientName: newDeal.clientName,
    };
    setActivities((prev) => [newActivity, ...prev]);
  };

  // User correction #1: Manual activity logging after Call or WhatsApp interaction
  const logManualInteraction = (data: Omit<InteractionLog, 'id' | 'timestamp'>) => {
    const client = clients.find((c) => c.id === data.clientId);
    const displayName = client ? getClientDisplayName(client) : data.clientName;

    const newLog: InteractionLog = {
      ...data,
      clientName: displayName,
      id: `int-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };

    setInteractions((prev) => [newLog, ...prev]);

    // Update client's lastContactedAt
    updateClient(newLog.clientId, {
      lastContactedAt: newLog.timestamp,
      ...(newLog.followUpDate ? { nextFollowUpDate: newLog.followUpDate } : {}),
    });

    // Create Activity entry
    const noteText = newLog.notes ? ` — ${newLog.notes}` : '';
    const followUpText = newLog.followUpDate
      ? ` Follow-up: ${newLog.followUpDate}${newLog.followUpTime ? ` at ${newLog.followUpTime}` : ''}.`
      : '';

    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      type: newLog.type === 'Call' ? 'call' : 'whatsapp',
      title: `${newLog.type}: ${newLog.outcome}`,
      description: `${displayName}${noteText}${followUpText}`,
      timestamp: newLog.timestamp,
      clientId: newLog.clientId,
      clientName: displayName,
    };
    setActivities((prev) => [newActivity, ...prev]);

    // If a follow up date was provided, create a pending follow-up entry
    if (newLog.followUpDate) {
      const newFollowUp: FollowUp = {
        id: `fu-${Date.now()}`,
        clientId: newLog.clientId,
        clientName: displayName,
        clientPhone: client?.phone || '',
        scheduledDate: newLog.followUpDate,
        dueTime: newLog.followUpTime || '11:00 AM',
        status: 'Pending',
        priority: 'High',
        note: newLog.notes
          ? `${newLog.outcome}: ${newLog.notes}`
          : `Follow-up after ${newLog.type.toLowerCase()} (${newLog.outcome})`,
        propertyRequirement: client?.requirement || 'Not specified',
      };
      setFollowUps((prev) => [newFollowUp, ...prev]);
    }
  };

  // User correction #4: Mock simulated lead import
  const simulateMockLeadInflux = () => {
    const mockNames = ['Gaurav Kulkarni', 'Meera Singhal', 'Nitin Deshpande', 'Siddharth Rao'];
    const mockSources: LeadSource[] = ['MagicBricks', 'Meta Ads', '99acres', 'Housing.com'];
    const mockLocs = ['Baner', 'Wakad', 'Kharadi', 'Hinjewadi'];
    const mockTypes = ['2 BHK', '3 BHK'] as const;

    const randomName = mockNames[Math.floor(Math.random() * mockNames.length)];
    const randomSource = mockSources[Math.floor(Math.random() * mockSources.length)];
    const randomLoc = mockLocs[Math.floor(Math.random() * mockLocs.length)];
    const randomType = mockTypes[Math.floor(Math.random() * mockTypes.length)];

    addClient({
      name: `${randomName}`,
      phone: `98${Math.floor(10000000 + Math.random() * 90000000)}`,
      email: `${randomName.toLowerCase().replace(' ', '.')}@example.com`,
      requirement: `${randomType} in ${randomLoc}`,
      propertyType: randomType,
      preferredLocations: [randomLoc],
      budgetMin: 7500000,
      budgetMax: 9500000,
      interestLevel: 'Hot',
      pipelineStage: 'New',
      leadSource: randomSource,
      notes: `Simulated inbound lead from ${randomSource} portal inquiry. Client submitted form 5 minutes ago.`,
      nextFollowUpDate: new Date().toISOString().split('T')[0],
      isPriority: true,
    });
  };

  const resetToMockData = () => {
    localStorage.clear();
    setClients(INITIAL_CLIENTS);
    setFollowUps(INITIAL_FOLLOW_UPS);
    setMeetings(INITIAL_MEETINGS);
    setDeals(INITIAL_DEALS);
    setActivities(INITIAL_ACTIVITIES);
    setInteractions([]);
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
        periodFilter,
        setPeriodFilter,
        customDateRange,
        setCustomDateRange,
        isAddClientModalOpen,
        setIsAddClientModalOpen,
        selectedClientForModal,
        setSelectedClientForModal,
        interactionModal,
        setInteractionModal,
        addClient,
        updateClient,
        deleteClient,
        markFollowUpCompleted,
        addFollowUp,
        updateMeetingStatus,
        addDeal,
        logManualInteraction,
        simulateMockLeadInflux,
        resetToMockData,
        summaryCounts,
        dailyPriorityClients,
        todayFollowUps,
        overdueFollowUps,
        todayMeetings,
        upcomingMeetings,
        revenueStats,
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
