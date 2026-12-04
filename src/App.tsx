import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CrmProvider, useCrm } from './context/CrmContext';
import { AuthScreen } from './components/auth/AuthScreen';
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

const AuthGate: React.FC = () => {
  const { user, loading, isPasswordRecovery } = useAuth();
  const isCallback = typeof window !== 'undefined' && window.location.pathname === '/auth/callback';

  if (loading) {
    return (
      <div className="min-h-dvh bg-[var(--color-paper)] text-[var(--color-muted)] flex items-center justify-center font-sans">
        <div className="text-center space-y-2">
          <div className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium">
            {isCallback ? 'Completing sign-in…' : 'Loading workspace…'}
          </p>
        </div>
      </div>
    );
  }

  if (!user || isPasswordRecovery) {
    return <AuthScreen />;
  }

  return (
    <CrmProvider key={user.id}>
      <AppLayout>
        <PageRenderer />
      </AppLayout>
    </CrmProvider>
  );
};

export function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}

export default App;
