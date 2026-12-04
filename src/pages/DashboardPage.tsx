import React from 'react';
import { useCrm } from '../context/CrmContext';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { DailyPrioritySection } from '../components/dashboard/DailyPrioritySection';
import { UpcomingMeetingsSection } from '../components/dashboard/UpcomingMeetingsSection';
import { RecentActivitySection } from '../components/dashboard/RecentActivitySection';
import { DashboardSectionBoundary, DashboardSkeleton } from '../components/dashboard/DashboardStates';

export const DashboardPage: React.FC = () => {
  const { isLoadingData, clients } = useCrm();

  if (isLoadingData && clients.length === 0) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* 1. Today's Overview — Lead counts & daily action indicators */}
      <section aria-label="Today's Overview">
        <DashboardSectionBoundary sectionName="Today's Overview">
          <SummaryCards />
        </DashboardSectionBoundary>
      </section>

      {/* 2. Primary Operational Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Main Section: Needs Your Attention */}
        <section aria-label="Needs Your Attention" className="xl:col-span-8 min-w-0">
          <DashboardSectionBoundary sectionName="Needs Your Attention">
            <DailyPrioritySection />
          </DashboardSectionBoundary>
        </section>

        {/* Right Rail: Upcoming Site Visits & Meetings + Recent Client Interactions */}
        <div className="xl:col-span-4 space-y-6 min-w-0">
          <section aria-label="Upcoming Site Visits and Meetings">
            <DashboardSectionBoundary sectionName="Upcoming Site Visits">
              <UpcomingMeetingsSection />
            </DashboardSectionBoundary>
          </section>

          <section aria-label="Recent Client Interactions">
            <DashboardSectionBoundary sectionName="Recent Client Interactions">
              <RecentActivitySection />
            </DashboardSectionBoundary>
          </section>
        </div>
      </div>
    </div>
  );
};
