import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { AddClientModal } from '../clients/AddClientModal';
import { ClientDetailModal } from '../clients/ClientDetailModal';
import { LogInteractionModal } from '../interactions/LogInteractionModal';
import { useCrm } from '../../context/CrmContext';
import { AlertCircle, X } from 'lucide-react';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { storageError, clearStorageError, resetToMockData } = useCrm();

  return (
    <div className="flex h-dvh w-full bg-[var(--color-paper)] text-[var(--color-ink)] overflow-x-clip font-sans">
      {/* Desktop Persistent Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Topbar Header */}
        <Header />

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto overflow-x-clip px-4 py-5 sm:px-6 sm:py-6 lg:px-8 pb-24 md:pb-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {storageError && (
              <div
                role="alert"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[var(--color-danger-soft)] border border-[var(--color-danger-border)] text-xs text-[var(--color-danger)]"
              >
                <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
                  <span className="font-medium leading-relaxed">{storageError}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => {
                      resetToMockData();
                      clearStorageError();
                    }}
                    className="px-2.5 py-1 rounded-md bg-[var(--color-surface)] border border-[var(--color-danger-border)] text-[var(--color-danger)] font-medium hover:bg-[var(--color-surface-subtle)] whitespace-nowrap"
                  >
                    Reset demo data
                  </button>
                  <button
                    type="button"
                    onClick={clearStorageError}
                    aria-label="Dismiss storage alert"
                    className="p-1 rounded-md hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation & More Drawer */}
      <MobileNav />

      {/* Global Modals */}
      <AddClientModal />
      <ClientDetailModal />
      <LogInteractionModal />
    </div>
  );
};
