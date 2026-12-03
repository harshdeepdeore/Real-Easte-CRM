import React, { useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { Button } from '../components/ui/Button';
import {
  Settings,
  ShieldCheck,
  Building2,
  MessageSquare,
  RotateCcw,
  Download,
  Save,
  Check,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { resetToMockData, clients, deals, followUps, meetings } = useCrm();

  const [brokerName, setBrokerName] = useState('Ajay Deshmukh');
  const [agencyName, setAgencyName] = useState('Prime Realty Partners');
  const [reraNumber, setReraNumber] = useState('A52100029384');
  const [city, setCity] = useState('Pune, Maharashtra');
  const [defaultCommission, setDefaultCommission] = useState('2.0');
  const [savedSuccess, setSavedSuccess] = useState(false);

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
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200/90 shadow-subtle">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              CRM Preferences & Agency Profile
            </h2>
            <p className="text-xs text-slate-500">
              Configure RERA credentials, WhatsApp message presets, and local demo data
            </p>
          </div>
        </div>

        {savedSuccess && (
          <span className="text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 font-medium flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-3.5 h-3.5 text-emerald-600" /> Settings updated
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Agency & RERA Profile */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Building2 className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Broker & Agency Credentials
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Managing Broker Name
              </label>
              <input
                type="text"
                value={brokerName}
                onChange={(e) => setBrokerName(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Agency / Firm Trade Name
              </label>
              <input
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> MahaRERA Certificate #
              </label>
              <input
                type="text"
                value={reraNumber}
                onChange={(e) => setReraNumber(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Primary Operating Market
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Standard Brokerage (%)
              </label>
              <input
                type="number"
                step="0.25"
                value={defaultCommission}
                onChange={(e) => setDefaultCommission(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 2: WhatsApp Message Presets */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <MessageSquare className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              WhatsApp Message Presets
            </h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              General Follow-Up Message Template
            </label>
            <textarea
              rows={3}
              value={followUpTemplate}
              onChange={(e) => setFollowUpTemplate(e.target.value)}
              className="w-full text-xs font-mono rounded-lg border border-slate-300 p-2.5 text-slate-800"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Supports placeholders: &#123;clientName&#125;, &#123;agencyName&#125;, &#123;requirement&#125;, &#123;location&#125;
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Site Walkthrough Confirmation Template
            </label>
            <textarea
              rows={3}
              value={meetingTemplate}
              onChange={(e) => setMeetingTemplate(e.target.value)}
              className="w-full text-xs font-mono rounded-lg border border-slate-300 p-2.5 text-slate-800"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Supports placeholders: &#123;clientName&#125;, &#123;property&#125;, &#123;location&#125;, &#123;date&#125;, &#123;time&#125;
            </p>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Preferences
          </Button>
        </div>
      </form>

      {/* Section 3: Data Management & Reset */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-100">
          Demo State Management (Local Persistence)
        </h3>
        <p className="text-xs text-slate-500">
          All client inquiries, follow-up states, meetings, and deals are persisted to your browser's <code className="text-indigo-600 bg-indigo-50 px-1 py-0.5 rounded font-mono">localStorage</code>.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={exportDataJson}
          >
            Export All CRM Data (.json)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw className="w-4 h-4 text-rose-600" />}
            onClick={() => {
              if (window.confirm('Reset all CRM data back to the default Pune seed data?')) {
                resetToMockData();
                alert('CRM reset to initial seed data!');
              }
            }}
            className="text-rose-700 hover:text-rose-800 border-rose-200 hover:bg-rose-50"
          >
            Reset to Initial Sample Data
          </Button>
        </div>
      </div>
    </div>
  );
};
