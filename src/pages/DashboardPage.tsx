import React from 'react';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { DailyPrioritySection } from '../components/dashboard/DailyPrioritySection';
import { UpcomingMeetingsSection } from '../components/dashboard/UpcomingMeetingsSection';
import { RecentActivitySection } from '../components/dashboard/RecentActivitySection';
import { RevenueDealsSection } from '../components/dashboard/RevenueDealsSection';
import { LeadSourceSection } from '../components/dashboard/LeadSourceSection';
import { DashboardSectionBoundary } from '../components/dashboard/DashboardStates';

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* 1. Today's Overview — Three clickable action indicators */}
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

        {/* Right Rail: Upcoming Site Visits + Quiet Recent Activity */}
        <div className="xl:col-span-4 space-y-6 min-w-0">
          <section aria-label="Upcoming Site Visits">
            <DashboardSectionBoundary sectionName="Upcoming Site Visits">
              <UpcomingMeetingsSection />
            </DashboardSectionBoundary>
          </section>

          <section aria-label="Recent Activity">
            <DashboardSectionBoundary sectionName="Recent Activity">
              <RecentActivitySection />
            </DashboardSectionBoundary>
          </section>
        </div>
      </div>

      {/* 3. Secondary Business Insights — Lower on dashboard, visually quiet */}
      <section
        aria-label="Business Insights"
        className="pt-6 border-t border-[var(--color-rule)] space-y-4"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[var(--color-ink-2)] tracking-tight">
            Business Insights
          </h2>
          <span className="text-xs text-[var(--color-muted)]">
            Brokerage & source performance
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 min-w-0">
            <DashboardSectionBoundary sectionName="Brokerage Summary">
              <RevenueDealsSection />
            </DashboardSectionBoundary>
          </div>
          <div className="lg:col-span-5 min-w-0 flex">
            <div className="w-full">
              <DashboardSectionBoundary sectionName="Lead Sources">
                <LeadSourceSection />
              </DashboardSectionBoundary>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
