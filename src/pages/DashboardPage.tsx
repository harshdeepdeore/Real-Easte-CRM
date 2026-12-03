import React from 'react';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { DailyPrioritySection } from '../components/dashboard/DailyPrioritySection';
import { FollowUpsSection } from '../components/dashboard/FollowUpsSection';
import { UpcomingMeetingsSection } from '../components/dashboard/UpcomingMeetingsSection';
import { RevenueDealsSection } from '../components/dashboard/RevenueDealsSection';
import { LeadSourceSection } from '../components/dashboard/LeadSourceSection';
import { RecentActivitySection } from '../components/dashboard/RecentActivitySection';

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Section A: Summary Cards */}
      <section aria-label="Database Summary Metrics">
        <SummaryCards />
      </section>

      {/* Main Grid: Work Hub & Priorities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Primary Operations & Financials) - 7 cols on lg */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Section B: Today's Priorities */}
          <section aria-label="Today's Priorities">
            <DailyPrioritySection />
          </section>

          {/* Section E: Revenue & Deals Overview */}
          <section aria-label="Revenue and Deals Overview">
            <RevenueDealsSection />
          </section>

          {/* Section F: Lead Source Overview */}
          <section aria-label="Lead Sources Distribution">
            <LeadSourceSection />
          </section>
        </div>

        {/* Right Column (Schedules, Meetings & Activity Feed) - 5 cols on lg */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6">
          {/* Section C: Follow-ups */}
          <section aria-label="Scheduled Follow-ups">
            <FollowUpsSection />
          </section>

          {/* Section D: Upcoming Meetings & Site Visits */}
          <section aria-label="Upcoming Site Visits">
            <UpcomingMeetingsSection />
          </section>

          {/* Section G: Recent Activity Stream */}
          <section aria-label="Recent Activity Feed">
            <RecentActivitySection />
          </section>
        </div>
      </div>
    </div>
  );
};
