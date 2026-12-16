import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { createDefaultAgenticles } from '../data/defaultAgenticles';
import type { AgenticleProfile, HumourMode } from '../types/workspace';

interface AgenticleEditModalProps {
  profile: AgenticleProfile | null;
  onClose: () => void;
  onSave: (updated: AgenticleProfile) => void;
}

export function AgenticleEditModal({
  profile,
  onClose,
  onSave,
}: AgenticleEditModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [assigned, setAssigned] = useState(false);
  const [responsibilities, setResponsibilities] = useState('');
  const [customInstructions, setCustomInstructions] = useState('');
  const [humourMode, setHumourMode] = useState<HumourMode>('funny');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setRole(profile.role);
    setAssigned(profile.assigned);
    setResponsibilities(profile.responsibilities);
    setCustomInstructions(profile.customInstructions);
    setHumourMode(profile.humourMode);
    setError('');
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [profile, onClose]);

  if (!profile) return null;

  const slotPadded = String(profile.slotNumber).padStart(2, '0');

  const handleResetSlot = () => {
    const def = createDefaultAgenticles().find((item) => item.slotNumber === profile.slotNumber);
    if (!def) return;
    setName(def.name);
    setRole(def.role);
    setAssigned(def.assigned);
    setResponsibilities(def.responsibilities);
    setCustomInstructions(def.customInstructions);
    setHumourMode(def.humourMode);
    setError('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Enter a name or reset the slot to Unassigned.');
      return;
    }

    const isDefaultUnassigned = cleanName.toLowerCase().startsWith('unassigned agenticle');
    const finalAssigned = assigned && !isDefaultUnassigned;
    const finalRole = finalAssigned ? role.trim() || 'Specialist' : 'Unassigned';

    onSave({
      ...profile,
      name: cleanName.slice(0, 80),
      role: finalRole.slice(0, 80),
      assigned: finalAssigned,
      responsibilities: responsibilities.trim().slice(0, 500),
      customInstructions: customInstructions.trim().slice(0, 1200),
      humourMode,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agenticle-modal-title"
    >
      <div className="fixed inset-0 bg-black/75" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#232A3B] bg-[#11151E] p-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#232A3B] pb-4">
          <div>
            <p className="font-mono text-xs text-[#94A3B8]">
              Agent Farm · Slot {slotPadded} of 27
            </p>
            <h2 id="agenticle-modal-title" className="mt-0.5 text-lg font-semibold text-[#F1F5F9]">
              Edit Agenticle Profile
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile editor"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#171C28] hover:text-[#F1F5F9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-200"
            >
              {error}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ag-name" className="block text-xs font-medium text-[#CBD5E1]">
                Agenticle Name
              </label>
              <input
                id="ag-name"
                type="text"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (val.trim() && !val.trim().toLowerCase().startsWith('unassigned agenticle')) {
                    setAssigned(true);
                  }
                }}
                placeholder={`Unassigned Agenticle ${slotPadded}`}
                className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ag-role" className="block text-xs font-medium text-[#CBD5E1]">
                Role / Domain Focus
              </label>
              <input
                id="ag-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Security Review, Editorial, Audio"
                className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ag-humour" className="block text-xs font-medium text-[#CBD5E1]">
                Default Humour Setting
              </label>
              <select
                id="ag-humour"
                value={humourMode}
                onChange={(e) => setHumourMode(e.target.value as HumourMode)}
                className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
              >
                <option value="funny">Dry &amp; Funny (Default)</option>
                <option value="ruthlessly_funny">Ruthlessly Funny</option>
                <option value="straight">Straight / Formal</option>
              </select>
              <p className="mt-1 text-xs text-[#64748B]">
                Humour is always suppressed inside security warnings and error reports.
              </p>
            </div>

            <div className="flex items-end pb-1">
              <label className="flex min-h-[42px] w-full cursor-pointer items-center gap-3 rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#CBD5E1]">
                <input
                  type="checkbox"
                  checked={assigned}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setAssigned(checked);
                    if (!checked) {
                      setName(`Unassigned Agenticle ${slotPadded}`);
                      setRole('Unassigned');
                    }
                  }}
                  className="h-4 w-4 rounded border-[#334155] bg-[#11151E] text-cyan-400 focus:ring-cyan-400"
                />
                <span>Slot Assigned</span>
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="ag-resp" className="block text-xs font-medium text-[#CBD5E1]">
              Responsibilities &amp; Scope
            </label>
            <textarea
              id="ag-resp"
              rows={3}
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
              placeholder="What this Agenticle focuses on when invoked..."
              className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ag-instructions" className="block text-xs font-medium text-[#CBD5E1]">
              Additional Operator Prompt Instructions
            </label>
            <textarea
              id="ag-instructions"
              rows={4}
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="Optional prompt guidance layered on top of Mana-aligned team values..."
              className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#232A3B] pt-4">
            <button
              type="button"
              onClick={handleResetSlot}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#232A3B] px-3.5 py-2 text-xs font-medium text-[#94A3B8] hover:bg-[#171C28] hover:text-[#F1F5F9] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Slot {slotPadded}</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-lg border border-[#232A3B] px-4 py-2 text-sm font-medium text-[#CBD5E1] hover:bg-[#171C28]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-cyan-400 px-5 py-2 text-sm font-semibold text-[#090B10] hover:bg-cyan-300"
              >
                Save Profile
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
