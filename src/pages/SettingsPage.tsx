import React, { useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { RotateCcw, Download, Save, Check } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { resetToMockData, clients, deals, followUps, meetings } = useCrm();

  const [brokerName, setBrokerName] = useState('Ajay Deshmukh');
  const [agencyName, setAgencyName] = useState('Prime Realty Partners');
  const [reraNumber, setReraNumber] = useState('A52100029384');
  const [city, setCity] = useState('Pune, Maharashtra');
  const [defaultCommission, setDefaultCommission] = useState('2.0');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const [followUpTemplate, setFollowUpTemplate] = useState(
    'Hello {clientName}, greetings from {agencyName}! Following up regarding your {requirement} requirement in {location}. We have received verified builder inventory with prime payment plans. Would you be free for a brief call today?'
  );
  const [meetingTemplate, setMeetingTemplate] = useState(
    'Hello {clientName}, confirming our scheduled site visit at {property} in {location} on {date} at {time}. Our representative will meet you at the site pavilion.'
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const exportDataJson = () => {
    const data = {
      agency: { brokerName, agencyName, reraNumber, city },
      clients,
      deals,
      followUps,
      meetings,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `real-estate-crm-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <form onSubmit={handleSave} className="space-y-5">
        {/* Section 1: Broker & Agency Profile */}
        <div className="bg-[var(--color-surface)] p-5 rounded-lg border border-[var(--color-rule)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule)]">
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Broker & Agency Credentials
            </h2>
            {savedSuccess && (
              <span className="text-xs text-[var(--color-success)] bg-[var(--color-success-soft)] px-2.5 py-1 rounded-[5px] border border-[var(--color-success-border)] font-medium inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Saved
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-broker"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Managing Broker Name
              </label>
              <input
                id="settings-broker"
                type="text"
                value={brokerName}
                onChange={(e) => setBrokerName(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-agency"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Agency / Firm Name
              </label>
              <input
                id="settings-agency"
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="settings-rera"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                MahaRERA Certificate #
              </label>
              <input
                id="settings-rera"
                type="text"
                value={reraNumber}
                onChange={(e) => setReraNumber(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="settings-city"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Operating Market
              </label>
              <input
                id="settings-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-commission"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Default Brokerage (%)
              </label>
              <input
                id="settings-commission"
                type="number"
                step="0.25"
                value={defaultCommission}
                onChange={(e) => setDefaultCommission(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Section 2: WhatsApp Message Presets */}
        <div className="bg-[var(--color-surface)] p-5 rounded-lg border border-[var(--color-rule)] space-y-4">
          <h2 className="text-sm font-semibold text-[var(--color-ink)] pb-3 border-b border-[var(--color-rule)]">
            WhatsApp Message Presets
          </h2>

          <div>
            <label
              htmlFor="settings-fu-template"
              className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
            >
              Follow-up Template
            </label>
            <textarea
              id="settings-fu-template"
              rows={3}
              value={followUpTemplate}
              onChange={(e) => setFollowUpTemplate(e.target.value)}
              className="w-full text-xs rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] p-2.5 text-[var(--color-ink)] leading-relaxed"
            />
            <p className="text-[11px] text-[var(--color-muted)] mt-1">
              Placeholders: &#123;clientName&#125;, &#123;agencyName&#125;, &#123;requirement&#125;, &#123;location&#125;
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-meeting-template"
              className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
            >
              Site Visit Confirmation Template
            </label>
            <textarea
              id="settings-meeting-template"
              rows={3}
              value={meetingTemplate}
              onChange={(e) => setMeetingTemplate(e.target.value)}
              className="w-full text-xs rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] p-2.5 text-[var(--color-ink)] leading-relaxed"
            />
            <p className="text-[11px] text-[var(--color-muted)] mt-1">
              Placeholders: &#123;clientName&#125;, &#123;property&#125;, &#123;location&#125;, &#123;date&#125;, &#123;time&#125;
            </p>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" leftIcon={<Save className="w-4 h-4" />}>
              Save Preferences
            </Button>
          </div>
        </div>
      </form>

      {/* Section 3: Local Data Export & Reset */}
      <div className="bg-[var(--color-surface)] p-5 rounded-lg border border-[var(--color-rule)] space-y-3">
        <h2 className="text-sm font-semibold text-[var(--color-ink)] pb-2 border-b border-[var(--color-rule)]">
          Local Storage & Demo Data
        </h2>
        <p className="text-xs text-[var(--color-muted)] leading-relaxed">
          All client records, follow-ups, meetings, and deals are currently stored locally in your browser.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={exportDataJson}
          >
            Export JSON Backup
          </Button>

          {!confirmReset ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<RotateCcw className="w-4 h-4 text-[var(--color-danger)]" />}
              onClick={() => {
                setConfirmReset(true);
                setResetDone(false);
              }}
              className="text-[var(--color-danger)] border-[var(--color-danger-border)] hover:bg-[var(--color-danger-soft)]"
            >
              Reset Demo Data
            </Button>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[var(--color-danger-soft)] border border-[var(--color-danger-border)] text-xs">
              <span className="text-[var(--color-ink)] font-medium">Reset to initial seed data?</span>
              <button
                type="button"
                onClick={() => {
                  resetToMockData();
                  setConfirmReset(false);
                  setResetDone(true);
                  setTimeout(() => setResetDone(false), 3000);
                }}
                className="font-semibold text-[var(--color-danger)] hover:underline whitespace-nowrap"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[var(--color-muted)] hover:text-[var(--color-ink)] whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}

          {resetDone && (
            <span className="text-xs text-[var(--color-success)] font-medium inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Reset complete
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
