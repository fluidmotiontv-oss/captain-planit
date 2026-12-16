import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  Edit3,
  FolderPlus,
  Search,
  Trash2,
} from 'lucide-react';
import { DEMO_SAMPLE_ACTIVITY } from '../data/sampleDemoData';
import type {
  CreatorProject,
  DomainNodeId,
  NavSection,
  OllamaStatus,
  ServerHealth,
  WorkspaceState,
} from '../types/workspace';
import { SOVEREIGN_DOMAINS } from '../types/workspace';

interface CreatorCockpitProps {
  workspace: WorkspaceState;
  serverHealth: ServerHealth | null;
  ollamaStatus: OllamaStatus | null;
  healthError: string | null;
  onNavigate: (section: NavSection) => void;
  onNewProject: (domain?: DomainNodeId) => void;
  onEditProject: (project: CreatorProject) => void;
  onDeleteProject: (id: string) => void;
  onToggleDemoData: () => void;
  onExportJson: () => void;
}

const DOMAIN_FILTER_OPTIONS: Array<{ id: 'all' | DomainNodeId; label: string }> = [
  { id: 'all', label: 'All Domains' },
  { id: 'tech', label: 'fluidmotiontv.tech' },
  { id: 'site', label: 'fluidmotiontv.site' },
  { id: 'dragon9', label: 'dragon9.online' },
];

export function CreatorCockpit({
  workspace,
  serverHealth,
  ollamaStatus,
  healthError,
  onNavigate,
  onNewProject,
  onEditProject,
  onDeleteProject,
  onToggleDemoData,
  onExportJson,
}: CreatorCockpitProps) {
  const [domainFilter, setDomainFilter] = useState<'all' | DomainNodeId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workspace.projects.filter((project) => {
      if (domainFilter !== 'all' && project.domainNode !== domainFilter) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        project.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [workspace.projects, domainFilter, searchQuery]);

  const countsByNode = useMemo(
    () => ({
      tech: workspace.projects.filter((p) => p.domainNode === 'tech').length,
      site: workspace.projects.filter((p) => p.domainNode === 'site').length,
      dragon9: workspace.projects.filter((p) => p.domainNode === 'dragon9').length,
    }),
    [workspace.projects],
  );

  const maxDemoValue = Math.max(
    ...DEMO_SAMPLE_ACTIVITY.map((d) => d.drafts + d.assets),
    1,
  );

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <section className="flex flex-col justify-between gap-6 border-b border-[#232A3B] pb-7 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-medium text-cyan-400">
            Dragon9 Federation · Fluid Motion TV · Phase 1
          </p>
          <h1 className="text-2xl font-semibold text-[#F1F5F9] sm:text-3xl">
            Creating Creators for the next generation of digital media.
          </h1>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            Unified local-first workspace across all three sovereign domains. No external platforms,
            live trackers, or automated deployments are connected in Phase 1 — all saved records
            remain privately in your browser until exported.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleDemoData}
            className={`min-h-[40px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              workspace.demoModeActive
                ? 'border-amber-400/50 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                : 'border-[#232A3B] bg-[#11151E] text-[#CBD5E1] hover:bg-[#171C28]'
            }`}
          >
            {workspace.demoModeActive ? 'Clear Sample Demo Data' : 'Load Sample Demo Data'}
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#232A3B] bg-[#11151E] px-4 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:bg-[#171C28] whitespace-nowrap"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
        </div>
      </section>

      {/* Honest Local KPI Row */}
      <section aria-label="Local workspace totals" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#232A3B] bg-[#11151E] p-5">
          <p className="text-xs font-medium text-[#94A3B8]">Saved Local Projects</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F1F5F9]">
            {workspace.projects.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Stored in browser localStorage
          </p>
        </div>

        <div className="rounded-xl border border-[#232A3B] bg-[#11151E] p-5">
          <p className="text-xs font-medium text-[#94A3B8]">Local Content Drafts</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F1F5F9]">
            {workspace.contentDrafts.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Offline drafts · No social API linked
          </p>
        </div>

        <div className="rounded-xl border border-[#232A3B] bg-[#11151E] p-5">
          <p className="text-xs font-medium text-[#94A3B8]">CAPTAIN PLANIT Guides</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F1F5F9]">
            {workspace.planitGuides.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Instructions only · 0 executed
          </p>
        </div>

        <div className="rounded-xl border border-[#232A3B] bg-[#11151E] p-5">
          <p className="text-xs font-medium text-[#94A3B8]">AI Backends (Server-Side)</p>
          <p className="mt-2 font-mono text-sm font-semibold text-[#F1F5F9]">
            {serverHealth?.model ?? 'gemini-4-hydrogen'} + Ollama
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            {healthError
              ? 'Server unreachable'
              : serverHealth === null
                ? 'Checking server...'
                : serverHealth.apiKeyConfigured
                  ? 'Gemini ready'
                  : 'Gemini key unset'}
            {' · '}
            {ollamaStatus === null
              ? 'Checking Local AI...'
              : ollamaStatus.reachable
                ? `Local AI online (${ollamaStatus.models.length} installed)`
                : 'Local AI unavailable'}
          </p>
        </div>
      </section>

      {/* Analytics / Activity Section — Strict Empty State unless Demo Mode opted in */}
      <section
        aria-labelledby="analytics-heading"
        className="rounded-xl border border-[#232A3B] bg-[#11151E] p-6"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 id="analytics-heading" className="text-base font-semibold text-[#F1F5F9]">
              Cross-Platform Analytics &amp; Publishing Activity
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              {workspace.demoModeActive
                ? 'Displaying labelled sample demo data · External social and telemetry APIs remain disconnected in Phase 1.'
                : 'No external analytics or social platform connectors are active in Phase 1.'}
            </p>
          </div>
          {workspace.demoModeActive ? (
            <span className="font-mono text-xs text-amber-300">
              Sample Demo Mode Active
            </span>
          ) : (
            <span className="font-mono text-xs text-[#64748B]">
              Disconnected · Empty State
            </span>
          )}
        </div>

        {!workspace.demoModeActive ? (
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-lg border border-dashed border-[#232A3B] bg-[#090B10] p-6 sm:flex-row sm:items-center">
            <div className="max-w-xl space-y-1">
              <p className="text-sm font-medium text-[#F1F5F9]">
                No live analytics stream connected
              </p>
              <p className="text-xs leading-relaxed text-[#94A3B8]">
                Phase 1 intentionally avoids fabricated metrics. Create local projects and drafts
                to track your own workflow, or opt in to sample demo data to preview chart layouts.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNewProject('dragon9')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-cyan-300 whitespace-nowrap"
              >
                <FolderPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Create First Project</span>
              </button>
              <button
                type="button"
                onClick={onToggleDemoData}
                className="min-h-[40px] rounded-lg border border-[#232A3B] px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C28] whitespace-nowrap"
              >
                Preview Sample Demo Data
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-7 gap-3 rounded-lg border border-[#232A3B] bg-[#090B10] p-5">
              {DEMO_SAMPLE_ACTIVITY.map((point) => {
                const total = point.drafts + point.assets;
                const heightPct = Math.max(12, Math.round((total / maxDemoValue) * 100));
                const draftPct = Math.round((point.drafts / total) * 100);
                return (
                  <div key={point.label} className="flex flex-col items-center gap-2">
                    <span className="font-mono text-xs tabular-nums text-[#94A3B8]">{total}</span>
                    <div className="flex h-32 w-full max-w-[40px] items-end rounded bg-[#171C28] p-1">
                      <div
                        className="flex w-full flex-col justify-end overflow-hidden rounded-sm"
                        style={{ height: `${heightPct}%` }}
                        aria-label={`${point.label}: ${point.drafts} sample drafts, ${point.assets} sample assets`}
                      >
                        <div
                          className="w-full bg-amber-400/80"
                          style={{ height: `${100 - draftPct}%` }}
                        />
                        <div
                          className="w-full bg-cyan-400"
                          style={{ height: `${draftPct}%` }}
                        />
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#64748B]">{point.label}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
              <span>
                Cyan: Sample content drafts · Gold: Sample studio assets (Demo illustration only)
              </span>
              <button
                type="button"
                onClick={onToggleDemoData}
                className="font-medium text-amber-300 underline-offset-4 hover:underline"
              >
                Remove sample data
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Sovereign 3-Domain Portal Matrix */}
      <section aria-labelledby="domains-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="domains-heading" className="text-base font-semibold text-[#F1F5F9]">
            Sovereign 3-Domain Architecture
          </h2>
          <span className="text-xs text-[#64748B]">
            3 nodes · Phase 1 navigation active
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {(['tech', 'site', 'dragon9'] as DomainNodeId[]).map((nodeId) => {
            const meta = SOVEREIGN_DOMAINS[nodeId];
            const nodeCount = countsByNode[nodeId];
            return (
              <article
                key={nodeId}
                className="flex flex-col justify-between rounded-xl border border-[#232A3B] bg-[#11151E] p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
                    <span>
                      {meta.pillar} · {meta.label}
                    </span>
                    <span className="font-mono tabular-nums text-[#CBD5E1]">
                      {nodeCount} {nodeCount === 1 ? 'project' : 'projects'}
                    </span>
                  </div>
                  <h3 className="font-mono text-base font-semibold text-[#F1F5F9]">
                    {meta.domain}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#CBD5E1]">{meta.phase1Scope}</p>
                  <p className="border-t border-[#232A3B] pt-3 text-xs leading-relaxed text-[#64748B]">
                    Deferred: {meta.deferredScope}
                  </p>
                </div>

                <div className="mt-5 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(nodeId)}
                    className="inline-flex min-h-[40px] w-full items-center justify-between rounded-lg border border-[#232A3B] bg-[#090B10] px-4 py-2 text-sm font-medium text-[#F1F5F9] transition-colors hover:border-cyan-400/50 hover:bg-[#171C28]"
                  >
                    <span>Open {meta.domain}</span>
                    <ArrowRight className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Local-First Project Library */}
      <section aria-labelledby="projects-heading" className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 id="projects-heading" className="text-base font-semibold text-[#F1F5F9]">
              Local Project Workspace
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              Filter, edit, or export records stored directly in this browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                aria-label="Search local projects"
                className="min-h-[40px] w-full rounded-lg border border-[#232A3B] bg-[#11151E] py-2 pl-9 pr-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none sm:w-56"
              />
            </div>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filter projects by sovereign domain"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#232A3B] bg-[#11151E] p-1"
        >
          {DOMAIN_FILTER_OPTIONS.map((option) => {
            const active = domainFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDomainFilter(option.id)}
                className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#171C28] text-[#F1F5F9]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {filteredProjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#232A3B] bg-[#11151E] p-8 text-center">
            <p className="text-sm font-medium text-[#F1F5F9]">
              {workspace.projects.length === 0
                ? 'No local projects saved yet'
                : 'No projects match your current filter'}
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              {workspace.projects.length === 0
                ? 'Start with a manual entry, generate a draft in dragon9.online, or load optional sample data.'
                : 'Clear your search query or switch back to All Domains.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNewProject(domainFilter === 'all' ? 'dragon9' : domainFilter)}
                className="min-h-[40px] rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-cyan-300"
              >
                Create Project
              </button>
              {workspace.projects.length === 0 ? (
                <button
                  type="button"
                  onClick={onToggleDemoData}
                  className="min-h-[40px] rounded-lg border border-[#232A3B] px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C28]"
                >
                  Load Sample Demo Data
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#232A3B] bg-[#11151E]">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#232A3B] text-xs font-medium text-[#94A3B8]">
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Domain</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232A3B]">
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="transition-colors hover:bg-[#171C28]/60"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#F1F5F9]">
                        {project.title}
                        {project.isDemo ? (
                          <span className="ml-2 font-mono text-xs font-normal text-amber-300">
                            [Sample]
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-xs text-[#94A3B8]">
                        {project.summary || 'No summary added'}
                        {project.tags.length > 0 ? ` · ${project.tags.join(' · ')}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#CBD5E1] whitespace-nowrap">
                      {SOVEREIGN_DOMAINS[project.domainNode].domain}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#94A3B8] capitalize whitespace-nowrap">
                      {project.persona}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[#94A3B8] whitespace-nowrap">
                      {new Date(project.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditProject(project)}
                          aria-label={`Edit ${project.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#171C28] hover:text-[#F1F5F9]"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProject(project.id)}
                          aria-label={`Delete ${project.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-red-500/10 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
