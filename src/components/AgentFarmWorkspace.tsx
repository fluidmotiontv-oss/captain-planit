import { useMemo, useState } from 'react';
import { ArrowUpRight, Edit3, Search, ShieldCheck } from 'lucide-react';
import { MANA_TEAM_VALUES } from '../data/defaultAgenticles';
import type { AgenticleProfile, HumourMode } from '../types/workspace';
import { AgenticleEditModal } from './AgenticleEditModal';

interface AgentFarmWorkspaceProps {
  agenticles: AgenticleProfile[];
  onUpdateAgenticle: (updated: AgenticleProfile) => void;
  onSelectForFederation: (profile: AgenticleProfile) => void;
}

const HUMOUR_LABELS: Record<HumourMode, string> = {
  funny: 'Dry & Funny',
  ruthlessly_funny: 'Ruthlessly Funny',
  straight: 'Straight / Formal',
};

export function AgentFarmWorkspace({
  agenticles,
  onUpdateAgenticle,
  onSelectForFederation,
}: AgentFarmWorkspaceProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [assignmentFilter, setAssignmentFilter] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [editingProfile, setEditingProfile] = useState<AgenticleProfile | null>(null);
  const [showEthos, setShowEthos] = useState(false);

  const assignedCount = useMemo(
    () => agenticles.filter((a) => a.assigned).length,
    [agenticles],
  );
  const unassignedCount = agenticles.length - assignedCount;

  const uniqueRoles = useMemo(() => {
    const roles = new Set<string>();
    for (const item of agenticles) {
      if (item.role.trim()) roles.add(item.role.trim());
    }
    return Array.from(roles).sort((a, b) => {
      if (a === 'Unassigned') return 1;
      if (b === 'Unassigned') return -1;
      return a.localeCompare(b);
    });
  }, [agenticles]);

  const filteredAgenticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return agenticles.filter((item) => {
      if (assignmentFilter === 'assigned' && !item.assigned) return false;
      if (assignmentFilter === 'unassigned' && item.assigned) return false;
      if (roleFilter !== 'all' && item.role !== roleFilter) return false;
      if (!q) return true;
      const slotStr = String(item.slotNumber).padStart(2, '0');
      return (
        slotStr.includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.responsibilities.toLowerCase().includes(q) ||
        item.customInstructions.toLowerCase().includes(q)
      );
    });
  }, [agenticles, searchQuery, assignmentFilter, roleFilter]);

  return (
    <div className="space-y-6">
      {/* Honesty, Safety & Mana Ethos Header */}
      <section
        aria-labelledby="farm-ethos-heading"
        className="rounded-xl border border-[#232A3B] bg-[#11151E] p-5 space-y-4"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-cyan-400">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mana-Aligned Team · 27 Prompt Profiles · On-Demand Gemini Backend</span>
            </div>
            <h2 id="farm-ethos-heading" className="text-base font-semibold text-[#F1F5F9]">
              Agent Farm / Agenticles Roster
            </h2>
            <p className="max-w-3xl text-xs leading-relaxed text-[#94A3B8]">
              These 27 slots are editable prompt profiles that run on demand through the single
              server-side <code className="font-mono text-[#CBD5E1]">gemini-4-hydrogen</code>{' '}
              backend. No 27 independent models or background processes are running, and no
              repository writes, messages, shell commands, or deployments occur without explicit
              operator confirmation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowEthos((prev) => !prev)}
            className="min-h-[38px] shrink-0 rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C28] whitespace-nowrap"
          >
            {showEthos ? 'Hide Mana & Character Standard' : 'View Mana & Character Standard'}
          </button>
        </div>

        <dl className="grid grid-cols-2 gap-3 border-t border-[#232A3B] pt-4 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[#94A3B8]">Roster Capacity</dt>
            <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#F1F5F9]">
              {agenticles.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#94A3B8]">Assigned Profiles</dt>
            <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-cyan-300">
              {assignedCount}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#94A3B8]">Unassigned Slots</dt>
            <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#94A3B8]">
              {unassignedCount}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#94A3B8]">Background Processes</dt>
            <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#64748B]">
              0
            </dd>
          </div>
        </dl>

        {showEthos ? (
          <div className="rounded-lg border border-[#232A3B] bg-[#090B10] p-4">
            <p className="text-xs font-semibold text-[#F1F5F9]">
              Shared Team Character &amp; Mana-Aligned Values (Applied Server-Side)
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#CBD5E1]">
              {MANA_TEAM_VALUES.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      {/* Search & Filter Controls */}
      <section aria-label="Roster filters" className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter roster by assignment status"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#232A3B] bg-[#11151E] p-1"
        >
          {(
            [
              { id: 'all', label: `All (${agenticles.length})` },
              { id: 'assigned', label: `Assigned (${assignedCount})` },
              { id: 'unassigned', label: `Unassigned (${unassignedCount})` },
            ] as const
          ).map((tab) => {
            const active = assignmentFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setAssignmentFilter(tab.id)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#171C28] text-[#F1F5F9]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search slot, name, or role..."
              aria-label="Search Agenticle roster"
              className="min-h-[40px] w-full rounded-lg border border-[#232A3B] bg-[#11151E] py-2 pl-9 pr-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none sm:w-56"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#232A3B] bg-[#11151E] px-3 py-2 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
          >
            <option value="all">All Roles</option>
            {uniqueRoles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 27-Slot Roster Table */}
      {filteredAgenticles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#232A3B] bg-[#11151E] p-8 text-center">
          <p className="text-sm font-medium text-[#F1F5F9]">No Agenticle slots match this filter</p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Clear your search query or reset the role filter to view all 27 slots.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setAssignmentFilter('all');
              setRoleFilter('all');
            }}
            className="mt-4 min-h-[38px] rounded-lg border border-[#232A3B] px-4 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C28]"
          >
            Show All 27 Slots
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#232A3B] bg-[#11151E]">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#232A3B] text-xs font-medium text-[#94A3B8]">
                <th className="w-16 px-4 py-3">Slot</th>
                <th className="px-4 py-3">Agenticle</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Humour</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232A3B]">
              {filteredAgenticles.map((profile) => {
                const slotPadded = String(profile.slotNumber).padStart(2, '0');
                return (
                  <tr
                    key={profile.id}
                    className="transition-colors hover:bg-[#171C28]/60"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[#64748B]">
                      {slotPadded}
                    </td>
                    <td className="px-4 py-3.5">
                      <p
                        className={`font-medium ${
                          profile.assigned ? 'text-[#F1F5F9]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {profile.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#94A3B8]">
                        {profile.responsibilities
                          ? profile.responsibilities
                          : 'Unassigned slot — edit when ready to assign a real team profile.'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#CBD5E1] whitespace-nowrap">
                      {profile.role}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#94A3B8] whitespace-nowrap">
                      {HUMOUR_LABELS[profile.humourMode]}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectForFederation(profile)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#232A3B] bg-[#090B10] px-3 py-1.5 text-xs font-medium text-cyan-300 hover:border-cyan-400/50 hover:bg-[#171C28] whitespace-nowrap"
                        >
                          <span>Use in Federation</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProfile(profile)}
                          aria-label={`Edit slot ${slotPadded} ${profile.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#171C28] hover:text-[#F1F5F9]"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AgenticleEditModal
        profile={editingProfile}
        onClose={() => setEditingProfile(null)}
        onSave={onUpdateAgenticle}
      />
    </div>
  );
}
