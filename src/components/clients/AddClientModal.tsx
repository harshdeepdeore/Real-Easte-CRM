import React, { useState, useRef, useEffect } from 'react';
import { useCrm } from '../../context/CrmContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { VoiceNoteInput } from '../ui/VoiceNoteInput';
import { formatPhone, getClientDisplayName } from '../../utils/formatters';
import type {
  Client,
  InterestLevel,
  LeadSource,
  PropertyType,
} from '../../types/crm';
import { PUNE_LOCATIONS, LEAD_SOURCES } from '../../data/mockData';
import {
  Phone,
  User,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Plus,
} from 'lucide-react';

const QUICK_PROPERTY_TYPES: { label: string; type: PropertyType }[] = [
  { label: '1 BHK', type: '1 BHK' },
  { label: '2 BHK', type: '2 BHK' },
  { label: '3 BHK', type: '3 BHK' },
  { label: '4 BHK / Villa', type: '4 BHK / Villa' },
  { label: 'Commercial', type: 'Commercial Office' },
  { label: 'Plot', type: 'Plot' },
];

const QUICK_LOCATIONS = PUNE_LOCATIONS.slice(0, 8);

function getOffsetIsoDate(days: number): string {
  return new Date(Date.now() + days * 86400000).toISOString().split('T')[0];
}

export const AddClientModal: React.FC = () => {
  const {
    isAddClientModalOpen,
    setIsAddClientModalOpen,
    addClient,
    setSelectedClientForModal,
  } = useCrm();

  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [interestLevel, setInterestLevel] = useState<InterestLevel>('Warm');
  const [requirement, setRequirement] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('2 BHK');
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [customLocation, setCustomLocation] = useState('');
  const [budgetMinLakhs, setBudgetMinLakhs] = useState('');
  const [budgetMaxLakhs, setBudgetMaxLakhs] = useState('');
  const [notes, setNotes] = useState('');
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [leadSource, setLeadSource] = useState<LeadSource>('Walk-in');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedClient, setSavedClient] = useState<Client | null>(null);

  const phoneInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAddClientModalOpen && !savedClient) {
      const timer = setTimeout(() => {
        phoneInputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isAddClientModalOpen, savedClient]);

  const resetForm = () => {
    setPhone('');
    setName('');
    setInterestLevel('Warm');
    setRequirement('');
    setPropertyType('2 BHK');
    setSelectedLocations([]);
    setCustomLocation('');
    setBudgetMinLakhs('');
    setBudgetMaxLakhs('');
    setNotes('');
    setShowMoreOptions(false);
    setFollowUpDate('');
    setLeadSource('Walk-in');
    setErrors({});
    setSavedClient(null);
  };

  const handleClose = () => {
    resetForm();
    setIsAddClientModalOpen(false);
  };

  const toggleLocation = (loc: string) => {
    setSelectedLocations((prev) =>
      prev.includes(loc) ? prev.filter((item) => item !== loc) : [...prev, loc]
    );
  };

  const handlePropertyChipClick = (chip: { label: string; type: PropertyType }) => {
    setPropertyType(chip.type);
    if (!requirement.trim()) {
      setRequirement(chip.label);
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone || (cleanPhone.length !== 10 && cleanPhone.length !== 12)) {
      errs.phone = 'Enter a valid 10-digit mobile number.';
    }

    const minVal = budgetMinLakhs.trim() ? Number(budgetMinLakhs) : 0;
    const maxVal = budgetMaxLakhs.trim() ? Number(budgetMaxLakhs) : 0;
    if (
      (budgetMinLakhs.trim() && (Number.isNaN(minVal) || minVal < 0)) ||
      (budgetMaxLakhs.trim() && (Number.isNaN(maxVal) || maxVal < 0))
    ) {
      errs.budget = 'Enter valid budget numbers in Lakhs.';
    } else if (minVal > 0 && maxVal > 0 && minVal > maxVal) {
      errs.budget = 'Max budget should be greater than or equal to min budget.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const minVal = budgetMinLakhs.trim() ? Number(budgetMinLakhs) : 0;
    const maxVal = budgetMaxLakhs.trim() ? Number(budgetMaxLakhs) : 0;
    const combinedLocations = [...selectedLocations];
    const trimmedCustom = customLocation.trim();
    if (trimmedCustom && !combinedLocations.includes(trimmedCustom)) {
      combinedLocations.push(trimmedCustom);
    }

    const created = addClient({
      name: name.trim(),
      phone: phone.replace(/\D/g, ''),
      requirement: requirement.trim(),
      propertyType,
      preferredLocations: combinedLocations,
      budgetMin: minVal * 100000,
      budgetMax: maxVal * 100000,
      interestLevel,
      pipelineStage: 'New',
      leadSource,
      notes: notes.trim(),
      nextFollowUpDate: followUpDate || undefined,
      isPriority: interestLevel === 'Hot',
    });

    setSavedClient(created);
  };

  const handleOpenSavedProfile = () => {
    if (!savedClient) return;
    const clientToOpen = savedClient;
    resetForm();
    setIsAddClientModalOpen(false);
    setSelectedClientForModal(clientToOpen);
  };

  return (
    <Modal
      isOpen={isAddClientModalOpen}
      onClose={handleClose}
      title={savedClient ? 'Client Saved' : 'Quick Add Client'}
      subtitle={
        savedClient
          ? undefined
          : 'Only a phone number is required — add other details anytime.'
      }
      maxWidth="md"
    >
      {savedClient ? (
        <div className="py-4 space-y-5">
          <div className="p-4 rounded-xl bg-[var(--color-success-soft)] border border-[var(--color-success-border)] flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[var(--color-success)] shrink-0 mt-0.5" />
            <div className="space-y-1 min-w-0">
              <p className="text-sm font-semibold text-[var(--color-ink)]">
                {getClientDisplayName(savedClient)} added to Clients
              </p>
              <p className="text-xs text-[var(--color-ink-2)] tabular-nums">
                {formatPhone(savedClient.phone)}
                {savedClient.requirement ? ` · ${savedClient.requirement}` : ''}
                {savedClient.preferredLocations.length > 0
                  ? ` · ${savedClient.preferredLocations.join(', ')}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="sm:mr-auto"
            >
              Done
            </Button>
            <Button
              type="button"
              variant="secondary"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={resetForm}
            >
              Add Another
            </Button>
            <Button
              type="button"
              variant="primary"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={handleOpenSavedProfile}
            >
              Open Client Profile
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Primary Fields: Phone (required) & Name (optional) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="quick-add-phone"
                className="block text-xs font-medium text-[var(--color-ink)] mb-1 flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 text-[var(--color-muted)]" />
                <span>Phone Number</span>
                <span className="text-[var(--color-danger)]">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-medium text-[var(--color-muted)] select-none">
                  +91
                </span>
                <input
                  ref={phoneInputRef}
                  id="quick-add-phone"
                  type="tel"
                  inputMode="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  placeholder="98234 56789"
                  aria-invalid={Boolean(errors.phone)}
                  className={`w-full h-10 text-sm rounded-lg border pl-11 pr-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] tabular-nums focus:outline focus:outline-2 focus:outline-[var(--color-focus)] focus:outline-offset-1 ${
                    errors.phone
                      ? 'border-[var(--color-danger)] bg-[var(--color-danger-soft)]/30'
                      : 'border-[var(--color-rule-strong)] bg-[var(--color-surface)]'
                  }`}
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-[var(--color-danger)] mt-1">{errors.phone}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="quick-add-name"
                className="block text-xs font-medium text-[var(--color-ink)] mb-1 flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5 text-[var(--color-muted)]" />
                <span>Client Name</span>
                <span className="text-[11px] font-normal text-[var(--color-muted)]">(Optional)</span>
              </label>
              <input
                id="quick-add-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Leave blank if unknown"
                className="w-full h-10 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline focus:outline-2 focus:outline-[var(--color-focus)] focus:outline-offset-1"
              />
            </div>
          </div>

          {/* Interest Level Segmented Toggle */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[var(--color-ink-2)]">
              Interest Level
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['Hot', 'Warm', 'Cold'] as const).map((level) => {
                const isSelected = interestLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setInterestLevel(level)}
                    aria-pressed={isSelected}
                    className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                      isSelected
                        ? level === 'Hot'
                          ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border-[var(--color-danger-border)] font-semibold'
                          : level === 'Warm'
                          ? 'bg-[var(--color-warn-soft)] text-[var(--color-warn)] border-[var(--color-warn-border)] font-semibold'
                          : 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent-border)] font-semibold'
                        : 'bg-[var(--color-surface)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:bg-[var(--color-surface-subtle)]'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Property Requirement + 1-tap Property Chips */}
          <div className="space-y-1.5">
            <label
              htmlFor="quick-add-req"
              className="block text-xs font-medium text-[var(--color-ink-2)]"
            >
              Property Requirement <span className="text-[var(--color-muted)] font-normal">(Optional)</span>
            </label>
            <input
              id="quick-add-req"
              type="text"
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder="e.g. 2 BHK near IT park, East facing"
              className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline focus:outline-2 focus:outline-[var(--color-focus)] focus:outline-offset-1"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {QUICK_PROPERTY_TYPES.map((chip) => {
                const active = propertyType === chip.type && requirement.includes(chip.label);
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handlePropertyChipClick(chip)}
                    className={`px-2.5 py-1 rounded-md text-xs border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent-border)] font-medium'
                        : 'bg-[var(--color-surface-subtle)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:bg-[var(--color-surface-muted)]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Preferred Location & Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="quick-add-location"
                className="block text-xs font-medium text-[var(--color-ink-2)]"
              >
                Preferred Location <span className="text-[var(--color-muted)] font-normal">(Optional)</span>
              </label>
              <input
                id="quick-add-location"
                type="text"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                placeholder="Type locality or tap below"
                className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline focus:outline-2 focus:outline-[var(--color-focus)] focus:outline-offset-1"
              />
              <div className="flex flex-wrap gap-1">
                {QUICK_LOCATIONS.map((loc) => {
                  const selected = selectedLocations.includes(loc);
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => toggleLocation(loc)}
                      className={`px-2 py-0.5 rounded text-[11px] border transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent-border)] font-medium'
                          : 'bg-[var(--color-surface)] text-[var(--color-muted)] border-[var(--color-rule)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {loc}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[var(--color-ink-2)]">
                Budget in ₹ Lakhs <span className="text-[var(--color-muted)] font-normal">(Optional)</span>
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={budgetMinLakhs}
                  onChange={(e) => setBudgetMinLakhs(e.target.value)}
                  placeholder="Min (e.g. 75)"
                  aria-label="Minimum budget in Lakhs"
                  className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] tabular-nums focus:outline focus:outline-2 focus:outline-[var(--color-focus)] focus:outline-offset-1"
                />
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={budgetMaxLakhs}
                  onChange={(e) => setBudgetMaxLakhs(e.target.value)}
                  placeholder="Max (e.g. 95)"
                  aria-label="Maximum budget in Lakhs"
                  className="w-full h-9 text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] tabular-nums focus:outline focus:outline-2 focus:outline-[var(--color-focus)] focus:outline-offset-1"
                />
              </div>
              {errors.budget && (
                <p className="text-xs text-[var(--color-danger)]">{errors.budget}</p>
              )}
            </div>
          </div>

          {/* Optional Voice-enabled Notes */}
          <VoiceNoteInput
            id="quick-add-notes"
            label="Notes (Optional)"
            value={notes}
            onChange={setNotes}
            placeholder="Loan status, floor preference, call summary…"
            rows={2}
          />

          {/* Collapsible More Options (Follow-up & Lead Source) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowMoreOptions((prev) => !prev)}
              aria-expanded={showMoreOptions}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  showMoreOptions ? 'rotate-180' : ''
                }`}
              />
              <span>Follow-up date & lead source (optional)</span>
            </button>

            {showMoreOptions && (
              <div className="mt-2.5 p-3 rounded-lg bg-[var(--color-surface-subtle)] border border-[var(--color-rule)] grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="quick-add-followup"
                    className="block text-xs font-medium text-[var(--color-ink-2)]"
                  >
                    Next Follow-up
                  </label>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <button
                      type="button"
                      onClick={() => setFollowUpDate(getOffsetIsoDate(0))}
                      className="px-2 py-0.5 rounded text-[11px] border border-[var(--color-rule)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)] text-[var(--color-ink-2)]"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setFollowUpDate(getOffsetIsoDate(1))}
                      className="px-2 py-0.5 rounded text-[11px] border border-[var(--color-rule)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)] text-[var(--color-ink-2)]"
                    >
                      Tomorrow
                    </button>
                    {followUpDate && (
                      <button
                        type="button"
                        onClick={() => setFollowUpDate('')}
                        className="px-2 py-0.5 rounded text-[11px] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    id="quick-add-followup"
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full h-9 text-xs rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)] tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quick-add-source"
                    className="block text-xs font-medium text-[var(--color-ink-2)] mb-1.5"
                  >
                    Lead Source
                  </label>
                  <select
                    id="quick-add-source"
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value as LeadSource)}
                    className="w-full h-9 text-xs rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-[var(--color-ink)]"
                  >
                    {LEAD_SOURCES.map((source) => (
                      <option key={source} value={source}>
                        {source}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Form Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--color-rule)]">
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Client
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
