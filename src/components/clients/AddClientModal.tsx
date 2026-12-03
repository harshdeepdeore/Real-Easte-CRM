import React, { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type {
  InterestLevel,
  PipelineStage,
  LeadSource,
  PropertyType,
} from '../../types/crm';
import {
  PUNE_LOCATIONS,
  PROPERTY_TYPES,
  LEAD_SOURCES,
  PIPELINE_STAGES,
} from '../../data/mockData';
import { User, Phone, Mail, Building, MapPin, IndianRupee, Layers, Tag, FileText } from 'lucide-react';

export const AddClientModal: React.FC = () => {
  const { isAddClientModalOpen, setIsAddClientModalOpen, addClient } = useCrm();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [requirement, setRequirement] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('3 BHK');
  const [selectedLocations, setSelectedLocations] = useState<string[]>(['Baner']);
  const [budgetMinLakhs, setBudgetMinLakhs] = useState<number>(80);
  const [budgetMaxLakhs, setBudgetMaxLakhs] = useState<number>(120);
  const [interestLevel, setInterestLevel] = useState<InterestLevel>('Hot');
  const [pipelineStage, setPipelineStage] = useState<PipelineStage>('New');
  const [leadSource, setLeadSource] = useState<LeadSource>('MagicBricks');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleLocation = (loc: string) => {
    if (selectedLocations.includes(loc)) {
      if (selectedLocations.length > 1) {
        setSelectedLocations(selectedLocations.filter((l) => l !== loc));
      }
    } else {
      setSelectedLocations([...selectedLocations, loc]);
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Please enter a valid client name (min 2 characters)';
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone || (cleanPhone.length !== 10 && cleanPhone.length !== 12)) {
      errs.phone = 'Please enter a valid 10-digit Indian phone number';
    }

    if (!requirement.trim()) {
      errs.requirement = 'Please specify client property requirement';
    }

    if (budgetMaxLakhs <= 0 || budgetMinLakhs > budgetMaxLakhs) {
      errs.budget = 'Max budget must be greater than or equal to min budget';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    addClient({
      name: name.trim(),
      phone: phone.replace(/\D/g, ''),
      email: email.trim() || undefined,
      requirement: requirement.trim(),
      propertyType,
      preferredLocations: selectedLocations,
      budgetMin: budgetMinLakhs * 100000,
      budgetMax: budgetMaxLakhs * 100000,
      interestLevel,
      pipelineStage,
      leadSource,
      notes: notes.trim(),
      nextFollowUpDate: followUpDate || undefined,
      isPriority: interestLevel === 'Hot',
    });

    setIsSubmitting(false);
    setIsAddClientModalOpen(false);

    // Reset form
    setName('');
    setPhone('');
    setEmail('');
    setRequirement('');
    setNotes('');
    setErrors({});
  };

  return (
    <Modal
      isOpen={isAddClientModalOpen}
      onClose={() => setIsAddClientModalOpen(false)}
      title="Add New Client / Lead"
      subtitle="Register an inquiry with requirement, budget, and interest level"
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" /> Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rajesh Patil"
              className={`w-full text-sm rounded-lg border px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.name ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
              }`}
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" /> Mobile Number <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-medium text-slate-500 select-none">
                +91
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98234 56789"
                className={`w-full text-sm rounded-lg border pl-11 pr-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.phone ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                }`}
              />
            </div>
            {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
          </div>
        </div>

        {/* Email & Requirement */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address (Optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rajesh.patil@example.com"
              className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-slate-400" /> Property Requirement <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder="e.g. 3 BHK with Balcony & East facing"
              className={`w-full text-sm rounded-lg border px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.requirement ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
              }`}
            />
            {errors.requirement && <p className="text-xs text-rose-500 mt-1">{errors.requirement}</p>}
          </div>
        </div>

        {/* Property Type & Budget (in Lakhs) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Property Type
            </label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyType)}
              className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1">
              <IndianRupee className="w-3.5 h-3.5 text-slate-400" /> Min Budget (₹ Lakhs)
            </label>
            <input
              type="number"
              step="5"
              min="10"
              max="5000"
              value={budgetMinLakhs}
              onChange={(e) => setBudgetMinLakhs(Number(e.target.value))}
              className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1">
              <IndianRupee className="w-3.5 h-3.5 text-slate-400" /> Max Budget (₹ Lakhs)
            </label>
            <input
              type="number"
              step="5"
              min="10"
              max="5000"
              value={budgetMaxLakhs}
              onChange={(e) => setBudgetMaxLakhs(Number(e.target.value))}
              className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
        {errors.budget && <p className="text-xs text-rose-500">{errors.budget}</p>}

        {/* Preferred Pune Locations */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" /> Preferred Pune Micromarkets
          </label>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 bg-slate-50 border border-slate-200 rounded-lg">
            {PUNE_LOCATIONS.map((loc) => {
              const isSelected = selectedLocations.includes(loc);
              return (
                <button
                  type="button"
                  key={loc}
                  onClick={() => toggleLocation(loc)}
                  className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-medium shadow-sm'
                      : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {loc} {isSelected && '✓'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interest Level, Pipeline Stage, Lead Source */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-slate-400" /> Interest Level
            </label>
            <select
              value={interestLevel}
              onChange={(e) => setInterestLevel(e.target.value as InterestLevel)}
              className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Hot">🔥 Hot Lead</option>
              <option value="Warm">⚡ Warm Lead</option>
              <option value="Cold">❄️ Cold Lead</option>
              <option value="Not Interested">⚪ Not Interested</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" /> Pipeline Stage
            </label>
            <select
              value={pipelineStage}
              onChange={(e) => setPipelineStage(e.target.value as PipelineStage)}
              className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              {PIPELINE_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Lead Source
            </label>
            <select
              value={leadSource}
              onChange={(e) => setLeadSource(e.target.value as LeadSource)}
              className="w-full text-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Initial Notes & First Follow-Up Date */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" /> Requirement Notes & Context
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Specific floor preference, Vastu compliance, loan status..."
              className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Initial Follow-up Date
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full text-sm rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Will appear in Today's Priority on this date.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setIsAddClientModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
          >
            Save Client
          </Button>
        </div>
      </form>
    </Modal>
  );
};
