import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import { Download, Save, Check, LogOut, AlertCircle } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, profile, updateProfile, signOut } = useAuth();
  const { clients, deals, followUps, meetings } = useCrm();

  const [brokerName, setBrokerName] = useState(profile.brokerName);
  const [agencyName, setAgencyName] = useState(profile.agencyName);
  const [reraNumber, setReraNumber] = useState(profile.reraNumber);
  const [city, setCity] = useState(profile.city);
  const [followUpTemplate, setFollowUpTemplate] = useState(profile.followUpTemplate);
  const [meetingTemplate, setMeetingTemplate] = useState(profile.meetingTemplate);

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    setSaveError(null);
    const res = await updateProfile({
      brokerName,
      agencyName,
      reraNumber,
      city,
      followUpTemplate,
      meetingTemplate,
    });
    setSaving(false);

    if (res.error) {
      setSaveError(res.error);
      return;
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const exportDataJson = () => {
    const data = {
      broker: {
        email: user?.email,
        brokerName,
        agencyName,
        reraNumber,
        city,
      },
      clients,
      followUps,
      meetings,
      deals,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `broker-crm-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <form onSubmit={handleSave} className="space-y-5">
        {/* Section 1: Broker & Agency Profile */}
        <div className="bg-[var(--color-surface)] p-5 rounded-lg border border-[var(--color-rule)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--color-rule)]">
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                Broker & Agency Profile
              </h2>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">{user?.email}</p>
            </div>
            {savedSuccess && (
              <span className="text-xs text-[var(--color-success)] bg-[var(--color-success-soft)] px-2.5 py-1 rounded-[5px] border border-[var(--color-success-border)] font-medium inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Saved
              </span>
            )}
          </div>

          {saveError && (
            <div
              role="alert"
              className="p-3 rounded-md bg-[var(--color-danger-soft)] border border-[var(--color-danger-border)] text-xs text-[var(--color-danger)] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-broker-name"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Your Name
              </label>
              <input
                id="settings-broker-name"
                type="text"
                required
                value={brokerName}
                onChange={(e) => setBrokerName(e.target.value)}
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-agency-name"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Agency / Firm Name (Optional)
              </label>
              <input
                id="settings-agency-name"
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder="e.g. Sahyadri Realty"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-rera"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                RERA Registration # (Optional)
              </label>
              <input
                id="settings-rera"
                type="text"
                value={reraNumber}
                onChange={(e) => setReraNumber(e.target.value)}
                placeholder="e.g. A52100029384"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="settings-city"
                className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
              >
                Operating City / Market (Optional)
              </label>
              <input
                id="settings-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Pune, Maharashtra"
                className="w-full h-9 text-sm rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: WhatsApp Templates */}
        <div className="bg-[var(--color-surface)] p-5 rounded-lg border border-[var(--color-rule)] space-y-4">
          <h2 className="text-sm font-semibold text-[var(--color-ink)] pb-3 border-b border-[var(--color-rule)]">
            WhatsApp Message Presets
          </h2>

          <div>
            <label
              htmlFor="settings-followup-template"
              className="block text-xs font-medium text-[var(--color-ink-2)] mb-1"
            >
              Follow-up Template
            </label>
            <textarea
              id="settings-followup-template"
              rows={3}
              value={followUpTemplate}
              onChange={(e) => setFollowUpTemplate(e.target.value)}
              className="w-full text-xs leading-relaxed rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 py-2 text-[var(--color-ink)]"
            />
            <p className="text-[11px] text-[var(--color-muted)] mt-1">
              Placeholders: {'{clientName}'}, {'{agencyName}'}, {'{requirement}'}, {'{location}'}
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
              rows={2}
              value={meetingTemplate}
              onChange={(e) => setMeetingTemplate(e.target.value)}
              className="w-full text-xs leading-relaxed rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 py-2 text-[var(--color-ink)]"
            />
            <p className="text-[11px] text-[var(--color-muted)] mt-1">
              Placeholders: {'{clientName}'}, {'{property}'}, {'{location}'}, {'{date}'}, {'{time}'}
            </p>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              disabled={saving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              {saving ? 'Saving…' : 'Save Preferences'}
            </Button>
          </div>
        </div>
      </form>

      {/* Section 3: Backup & Account Session */}
      <div className="bg-[var(--color-surface)] p-5 rounded-lg border border-[var(--color-rule)] space-y-4">
        <div className="pb-3 border-b border-[var(--color-rule)]">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">
            Account & Data Export
          </h2>
          <p className="text-xs text-[var(--color-muted)] mt-1">
            All client, follow-up, meeting, and deal records are saved privately under your account.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={exportDataJson}
          >
            Export JSON Backup
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<LogOut className="w-4 h-4 text-[var(--color-danger)]" />}
            onClick={() => void signOut()}
            className="text-[var(--color-danger)] border-[var(--color-danger-border)] hover:bg-[var(--color-danger-soft)]"
          >
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
};
