import React from 'react';
import { CrmProvider, useCrm } from './context/CrmContext';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { ClientsPage } from './pages/ClientsPage';
import { FollowUpsPage } from './pages/FollowUpsPage';
import { MeetingsPage } from './pages/MeetingsPage';
import { LeadsPipelinePage } from './pages/LeadsPipelinePage';
import { DealsRevenuePage } from './pages/DealsRevenuePage';
import { LeadSourcesPage } from './pages/LeadSourcesPage';
import { SettingsPage } from './pages/SettingsPage';

const PageRenderer: React.FC = () => {
  const { activePage } = useCrm();

  switch (activePage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'clients':
      return <ClientsPage />;
    case 'follow-ups':
      return <FollowUpsPage />;
    case 'meetings':
      return <MeetingsPage />;
    case 'pipeline':
      return <LeadsPipelinePage />;
    case 'deals':
      return <DealsRevenuePage />;
    case 'lead-sources':
      return <LeadSourcesPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
};

export function App() {
  return (
    <CrmProvider>
      <AppLayout>
        <PageRenderer />
      </AppLayout>
    </CrmProvider>
  );
}

export default App;
