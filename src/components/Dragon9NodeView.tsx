import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  Copy,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  requestFederationGenerate,
  requestPlanitInstructions,
} from '../lib/api';
import type {
  AgenticleProfile,
  CreatorProject,
  DeploymentGuide,
  DomainNodeId,
  HumourMode,
  LlmProvider,
  OllamaStatus,
  ServerHealth,
} from '../types/workspace';
import { AgentFarmWorkspace } from './AgentFarmWorkspace';

interface Dragon9NodeViewProps {
  projects: CreatorProject[];
  planitGuides: DeploymentGuide[];
  agenticles: AgenticleProfile[];
  serverHealth: ServerHealth | null;
  ollamaStatus: OllamaStatus | null;
  checkingOllama: boolean;
  onRefreshOllama: () => void;
  onUpdateAgenticle: (updated: AgenticleProfile) => void;
  onSaveProjectFromGeneration: (project: {
    title: string;
    domainNode: DomainNodeId;
    persona: 'gemini' | 'kimi' | 'superpuff';
    summary: string;
    content: string;
    tags: string[];
  }) => void;
  onSavePlanitGuide: (guide: Omit<DeploymentGuide, 'id' | 'createdAt'>) => void;
  onToggleChecklistItem: (guideId: string, itemId: string) => void;
  onDeletePlanitGuide: (guideId: string) => void;
  onEditProject: (project: CreatorProject) => void;
}

type SubTab = 'farm' | 'federation' | 'planit' | 'infrastructure';

export function Dragon9NodeView({
  projects,
  planitGuides,
  agenticles,
  serverHealth,
  ollamaStatus,
  checkingOllama,
  onRefreshOllama,
  onUpdateAgenticle,
  onSaveProjectFromGeneration,
  onSavePlanitGuide,
  onToggleChecklistItem,
  onDeletePlanitGuide,
  onEditProject,
}: Dragon9NodeViewProps) {
  const [activeTab, setActiveTab] = useState<SubTab>('farm');

  // Dual-Provider State (Gemini Cloud vs Local Ollama)
  const [provider, setProvider] = useState<LlmProvider>('gemini');
  const [ollamaModel, setOllamaModel] = useState<string>('');
  const [showOllamaHelp, setShowOllamaHelp] = useState(false);

  useEffect(() => {
    if (ollamaStatus?.reachable && ollamaStatus.models.length > 0) {
      if (!ollamaStatus.models.includes(ollamaModel)) {
        setOllamaModel(ollamaStatus.models[0]);
      }
    } else {
      setOllamaModel('');
    }
  }, [ollamaStatus, ollamaModel]);

  // Federation Generator State
  const [persona, setPersona] = useState<'gemini' | 'kimi' | 'superpuff'>('gemini');
  const [selectedAgenticleId, setSelectedAgenticleId] = useState<string>('agenticle-01');
  const [humourMode, setHumourMode] = useState<HumourMode>('funny');
  const [domainNode, setDomainNode] = useState<DomainNodeId>('dragon9');
  const [language, setLanguage] = useState('TypeScript');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [generatedOutput, setGeneratedOutput] = useState<string>('');
  const [generatedMeta, setGeneratedMeta] = useState<{
    provider: LlmProvider;
    model: string;
    persona: 'gemini' | 'kimi' | 'superpuff';
    domainNode: DomainNodeId;
    agenticleName?: string | null;
    humourMode: HumourMode;
    generatedAt: string;
  } | null>(null);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // CAPTAIN PLANIT State (Instructions ONLY)
  const [planitProject, setPlanitProject] = useState('');
  const [planitHost, setPlanitHost] = useState('dragon9 (antiX Linux / runit)');
  const [planitDomain, setPlanitDomain] = useState('dragon9.online');
  const [planitNotes, setPlanitNotes] = useState('');
  const [isBuildingPlanit, setIsBuildingPlanit] = useState(false);
  const [planitError, setPlanitError] = useState<string | null>(null);
  const [copiedGuideId, setCopiedGuideId] = useState<string | null>(null);

  const selectedAgenticle = useMemo(
    () => agenticles.find((item) => item.id === selectedAgenticleId) ?? null,
    [agenticles, selectedAgenticleId],
  );

  const assignedAgenticles = useMemo(
    () => agenticles.filter((item) => item.assigned),
    [agenticles],
  );
  const unassignedAgenticles = useMemo(
    () => agenticles.filter((item) => !item.assigned),
    [agenticles],
  );

  const handleSelectAgenticleInDropdown = (id: string) => {
    setSelectedAgenticleId(id);
    const match = agenticles.find((item) => item.id === id);
    if (match) {
      setHumourMode(match.humourMode);
    }
  };

  const handleUseInFederation = (profile: AgenticleProfile) => {
    setSelectedAgenticleId(profile.id);
    setHumourMode(profile.humourMode);
    if (profile.name.toLowerCase() === 'puff') {
      setPersona('superpuff');
    }
    setActiveTab('federation');
  };

  const handleGenerate = async (event: FormEvent) => {
    event.preventDefault();
    if (!prompt.trim()) {
      setGenError('Enter a prompt before running generation.');
      return;
    }
    setIsGenerating(true);
    setGenError(null);
    setSavedNotice(false);

    try {
      const response = await requestFederationGenerate({
        prompt: prompt.trim(),
        persona,
        domainNode,
        language,
        humourMode,
        provider,
        ollamaModel: provider === 'ollama' ? ollamaModel.trim() : undefined,
        agenticle: selectedAgenticle
          ? {
              slotNumber: selectedAgenticle.slotNumber,
              name: selectedAgenticle.name,
              role: selectedAgenticle.role,
              responsibilities: selectedAgenticle.responsibilities,
              customInstructions: selectedAgenticle.customInstructions,
              humourMode,
            }
          : null,
      });
      setGeneratedOutput(response.output);
      setGeneratedMeta({
        provider: response.provider,
        model: response.model,
        persona: response.persona,
        domainNode: response.domainNode,
        agenticleName: response.agenticleName,
        humourMode: response.humourMode,
        generatedAt: response.generatedAt,
      });
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Generation request failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveGeneratedToLocal = () => {
    if (!generatedOutput || !generatedMeta) return;
    const cleanTitle =
      prompt.trim().split('\n')[0].slice(0, 64) ||
      `${generatedMeta.agenticleName || generatedMeta.persona} Generated Artifact`;
    const tags = [generatedMeta.persona, generatedMeta.provider, language.toLowerCase()];
    if (generatedMeta.agenticleName) {
      tags.unshift(generatedMeta.agenticleName.toLowerCase().replace(/\s+/g, '-'));
    }
    onSaveProjectFromGeneration({
      title: cleanTitle,
      domainNode: generatedMeta.domainNode,
      persona: generatedMeta.persona,
      summary: generatedMeta.agenticleName
        ? `Generated via ${generatedMeta.provider} / ${generatedMeta.model} (${generatedMeta.persona} · ${generatedMeta.agenticleName}).`
        : `Generated via ${generatedMeta.provider} / ${generatedMeta.model} (${generatedMeta.persona} persona).`,
      content: generatedOutput,
      tags: tags.slice(0, 8),
    });
    setSavedNotice(true);
  };

  const handleGeneratePlanit = async (event: FormEvent) => {
    event.preventDefault();
    if (!planitProject.trim()) {
      setPlanitError('Enter a project name to generate deployment instructions.');
      return;
    }
    setIsBuildingPlanit(true);
    setPlanitError(null);

    try {
      const res = await requestPlanitInstructions({
        projectName: planitProject.trim(),
        targetHost: planitHost.trim() || 'dragon9 (antiX Linux / runit)',
        domain: planitDomain.trim() || 'dragon9.online',
        stackNotes: planitNotes.trim(),
        provider,
        ollamaModel: provider === 'ollama' ? ollamaModel.trim() : undefined,
      });

      onSavePlanitGuide({
        projectName: res.projectName,
        targetHost: res.targetHost,
        domain: res.domain,
        summary: res.summary,
        instructionsMarkdown: res.instructionsMarkdown,
        configSnippet: res.configSnippet,
        checklist: res.checklist.map((label, idx) => ({
          id: `chk-${Date.now()}-${idx}`,
          label,
          checked: false,
        })),
        executed: false,
        disclaimer: res.disclaimer,
      });

      setPlanitProject('');
      setPlanitNotes('');
    } catch (err) {
      setPlanitError(
        err instanceof Error ? err.message : 'Failed to generate CAPTAIN PLANIT instructions.',
      );
    } finally {
      setIsBuildingPlanit(false);
    }
  };

  const handleCopyText = async (text: string, guideId?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (guideId) {
        setCopiedGuideId(guideId);
        window.setTimeout(() => setCopiedGuideId((prev) => (prev === guideId ? null : prev)), 1800);
      } else {
        setCopiedOutput(true);
        window.setTimeout(() => setCopiedOutput(false), 1800);
      }
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-[#232A3B] pb-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-cyan-400">
            Node 3 · Agent Farm, Federation Studio &amp; CAPTAIN PLANIT
          </p>
          <h1 className="font-mono text-2xl font-semibold text-[#F1F5F9]">
            dragon9.online
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Manage the 27-slot Mana-aligned Agenticles roster and run on-demand prompts through
            either server-side{' '}
            <code className="font-mono text-xs text-cyan-300">gemini-4-hydrogen</code> or your
            local <code className="font-mono text-xs text-amber-300">Ollama</code> runtime.
          </p>
        </div>

        <div className="text-xs text-[#94A3B8] sm:text-right">
          <p className="font-mono text-[#CBD5E1]">
            Gemini: {serverHealth?.apiKeyConfigured ? 'Configured' : 'Key Unset'} · Local AI:{' '}
            {ollamaStatus?.reachable
              ? `Online (${ollamaStatus.models.length} installed)`
              : 'Unavailable'}
          </p>
          <p className="mt-0.5 text-[#64748B]">All endpoints configured strictly server-side</p>
        </div>
      </header>

      {/* Dual-Provider Runtime Bar (Gemini Cloud + Local Ollama) */}
      <section
        aria-label="LLM backend selection"
        className="rounded-xl border border-[#232A3B] bg-[#11151E] p-4 space-y-3"
      >
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-[#94A3B8]">Active Backend:</span>
            <div
              role="radiogroup"
              aria-label="Select LLM provider"
              className="inline-flex items-center gap-1 rounded-lg border border-[#232A3B] bg-[#090B10] p-1"
            >
              <button
                type="button"
                role="radio"
                aria-checked={provider === 'gemini'}
                onClick={() => setProvider('gemini')}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap ${
                  provider === 'gemini'
                    ? 'bg-[#171C28] text-cyan-300'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                Gemini (gemini-4-hydrogen)
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={provider === 'ollama'}
                onClick={() => setProvider('ollama')}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap ${
                  provider === 'ollama'
                    ? 'bg-[#171C28] text-amber-300'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                Local Ollama
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {provider === 'ollama' ? (
              ollamaStatus?.reachable && ollamaStatus.models.length > 0 ? (
                <select
                  aria-label="Select installed Ollama model"
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                  className="min-h-[36px] rounded-lg border border-[#232A3B] bg-[#090B10] px-3 py-1.5 font-mono text-xs text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
                >
                  {ollamaStatus.models.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="inline-flex min-h-[36px] items-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 font-mono text-xs text-amber-200">
                  {ollamaStatus?.reachable
                    ? '0 installed models in Ollama'
                    : 'Local AI unavailable'}
                </span>
              )
            ) : null}

            <button
              type="button"
              onClick={onRefreshOllama}
              disabled={checkingOllama}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#232A3B] bg-[#090B10] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C28] disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${checkingOllama ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Recheck Ollama</span>
            </button>

            <button
              type="button"
              onClick={() => setShowOllamaHelp((prev) => !prev)}
              className="min-h-[36px] rounded-lg border border-[#232A3B] px-3 py-1.5 text-xs font-medium text-[#94A3B8] hover:bg-[#171C28] hover:text-[#F1F5F9] whitespace-nowrap"
            >
              {showOllamaHelp ? 'Hide Local Setup' : 'Local Setup'}
            </button>
          </div>
        </div>

        <p className="text-xs text-[#94A3B8]">
          {provider === 'gemini' ? (
            <>
              Routing to server-side <code className="font-mono text-[#CBD5E1]">gemini-4-hydrogen</code>{' '}
              via Interactions API (<code className="font-mono">store: false</code>).
            </>
          ) : ollamaStatus?.reachable ? (
            ollamaStatus.models.length > 0 ? (
              <>
                Connected to local Ollama at{' '}
                <code className="font-mono text-emerald-300">{ollamaStatus.baseUrl}</code> ·{' '}
                {ollamaStatus.models.length} installed{' '}
                {ollamaStatus.models.length === 1 ? 'model' : 'models'} detected.
              </>
            ) : (
              <>
                Connected to local Ollama at{' '}
                <code className="font-mono text-amber-300">{ollamaStatus.baseUrl}</code>, but no
                models are installed yet. Pull a model on your host (for example{' '}
                <code className="font-mono">ollama pull qwen2.5-coder:7b</code>) then click Recheck
                Ollama.
              </>
            )
          ) : (
            <>
              Local AI is unavailable — no Ollama daemon responded at{' '}
              <code className="font-mono text-amber-300">
                {ollamaStatus?.baseUrl ?? serverHealth?.ollamaBaseUrl ?? 'http://127.0.0.1:11434'}
              </code>
              . Start <code className="font-mono">ollama serve</code> on your host or set{' '}
              <code className="font-mono">OLLAMA_BASE_URL</code> on the server.
            </>
          )}
        </p>

        {showOllamaHelp ? (
          <div className="rounded-lg border border-[#232A3B] bg-[#090B10] p-4 font-mono text-xs leading-relaxed text-[#CBD5E1] space-y-1.5">
            <p className="font-sans text-xs font-semibold text-[#F1F5F9]">
              Running alongside local Ollama on dragon9 / dragon9top
            </p>
            <p>1. Start local daemon: ollama serve</p>
            <p>2. Pull a model: ollama pull qwen2.5-coder:7b</p>
            <p>
              3. Server env (.env): OLLAMA_BASE_URL=&quot;http://127.0.0.1:11434&quot; and
              OLLAMA_MODEL=&quot;qwen2.5-coder:7b&quot;
            </p>
            <p className="font-sans text-[#94A3B8]">
              Over WireGuard, point OLLAMA_BASE_URL to your dragon9 LAN/WG address on the server
              host only (never exposed to browser clients).
            </p>
          </div>
        ) : null}
      </section>

      {/* Segmented View Tabs */}
      <div
        role="tablist"
        aria-label="Dragon9 node sections"
        className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#232A3B] bg-[#11151E] p-1"
      >
        {(
          [
            { id: 'farm', label: `Agent Farm (${agenticles.length})` },
            { id: 'federation', label: 'Federation Generator' },
            { id: 'planit', label: `CAPTAIN PLANIT (${planitGuides.length})` },
            { id: 'infrastructure', label: 'Grid & Coastal Feeds' },
          ] as Array<{ id: SubTab; label: string }>
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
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

      {/* TAB 1: Agent Farm / 27 Agenticles Roster */}
      {activeTab === 'farm' ? (
        <AgentFarmWorkspace
          agenticles={agenticles}
          onUpdateAgenticle={onUpdateAgenticle}
          onSelectForFederation={handleUseInFederation}
        />
      ) : null}

      {/* TAB 2: Federation Generator (Integrated with Agenticle Profiles) */}
      {activeTab === 'federation' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section
            aria-labelledby="federation-form-heading"
            className="rounded-xl border border-[#232A3B] bg-[#11151E] p-6 lg:col-span-5"
          >
            <h2 id="federation-form-heading" className="text-base font-semibold text-[#F1F5F9]">
              Multi-Persona &amp; Agenticle Studio
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Routes through <code className="font-mono">POST /api/federation/generate</code> using{' '}
              <code className="font-mono">
                {provider === 'ollama'
                  ? ollamaModel
                    ? `ollama / ${ollamaModel}`
                    : 'Local Ollama'
                  : 'gemini-4-hydrogen'}
              </code>
              . Prompt profiles only — no automatic writes or executions.
            </p>

            <form onSubmit={handleGenerate} className="mt-5 space-y-4">
              {genError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs leading-relaxed text-red-200"
                >
                  {genError}
                </div>
              ) : null}

              <div>
                <label htmlFor="fed-agenticle" className="block text-xs font-medium text-[#CBD5E1]">
                  Agenticle Profile (27-Slot Roster)
                </label>
                <select
                  id="fed-agenticle"
                  value={selectedAgenticleId}
                  onChange={(e) => handleSelectAgenticleInDropdown(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">None — Base Federation Persona Only</option>
                  <optgroup label={`Assigned Agenticles (${assignedAgenticles.length})`}>
                    {assignedAgenticles.map((item) => (
                      <option key={item.id} value={item.id}>
                        {String(item.slotNumber).padStart(2, '0')} · {item.name} — {item.role}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={`Unassigned Slots (${unassignedAgenticles.length})`}>
                    {unassignedAgenticles.map((item) => (
                      <option key={item.id} value={item.id}>
                        {String(item.slotNumber).padStart(2, '0')} · {item.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
                {selectedAgenticle ? (
                  <p className="mt-1.5 text-xs text-[#94A3B8]">
                    Active profile: <span className="text-[#F1F5F9]">{selectedAgenticle.name}</span>{' '}
                    · {selectedAgenticle.role}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="fed-persona" className="block text-xs font-medium text-[#CBD5E1]">
                    Federation Engine Mode
                  </label>
                  <select
                    id="fed-persona"
                    value={persona}
                    onChange={(e) => setPersona(e.target.value as 'gemini' | 'kimi' | 'superpuff')}
                    className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="gemini">Gemini Architect</option>
                    <option value="kimi">Kimi.AI Reviewer</option>
                    <option value="superpuff">SuperPuff / Puff Coord</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="fed-humour" className="block text-xs font-medium text-[#CBD5E1]">
                    Humour Setting
                  </label>
                  <select
                    id="fed-humour"
                    value={humourMode}
                    onChange={(e) => setHumourMode(e.target.value as HumourMode)}
                    className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="funny">Dry &amp; Funny</option>
                    <option value="ruthlessly_funny">Ruthlessly Funny</option>
                    <option value="straight">Straight / Formal</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="fed-domain" className="block text-xs font-medium text-[#CBD5E1]">
                    Target Domain
                  </label>
                  <select
                    id="fed-domain"
                    value={domainNode}
                    onChange={(e) => setDomainNode(e.target.value as DomainNodeId)}
                    className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="dragon9">dragon9.online</option>
                    <option value="tech">fluidmotiontv.tech</option>
                    <option value="site">fluidmotiontv.site</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="fed-lang" className="block text-xs font-medium text-[#CBD5E1]">
                    Output Format
                  </label>
                  <input
                    id="fed-lang"
                    type="text"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    placeholder="TypeScript, Markdown, Diff..."
                    className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="fed-prompt" className="block text-xs font-medium text-[#CBD5E1]">
                  Specification or Prompt
                </label>
                <textarea
                  id="fed-prompt"
                  rows={5}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the audit, handover summary, code review, or creator brief..."
                  className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#090B10] transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>
                      {provider === 'ollama'
                        ? `Generating via Local Ollama${ollamaModel ? ` (${ollamaModel})` : ''}...`
                        : 'Generating via gemini-4-hydrogen...'}
                    </span>
                  </>
                ) : (
                  <span>
                    {selectedAgenticle
                      ? `Generate as ${selectedAgenticle.name} (${provider === 'ollama' ? 'Ollama' : 'Gemini'})`
                      : `Generate Output (${provider === 'ollama' ? 'Ollama' : 'Gemini'})`}
                  </span>
                )}
              </button>
            </form>
          </section>

          <section
            aria-labelledby="federation-output-heading"
            className="flex flex-col rounded-xl border border-[#232A3B] bg-[#11151E] p-6 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232A3B] pb-4">
              <div>
                <h2 id="federation-output-heading" className="text-base font-semibold text-[#F1F5F9]">
                  Generated Output
                </h2>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  {generatedMeta
                    ? `Provider: ${generatedMeta.provider === 'ollama' ? 'Local Ollama' : 'Gemini'} · Model: ${generatedMeta.model} · ${generatedMeta.persona}${
                        generatedMeta.agenticleName ? ` · ${generatedMeta.agenticleName}` : ''
                      } · ${new Date(generatedMeta.generatedAt).toLocaleTimeString()}`
                    : 'Awaiting prompt submission'}
                </p>
              </div>

              {generatedOutput ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyText(generatedOutput)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#232A3B] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C28]"
                  >
                    {copiedOutput ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedOutput ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveGeneratedToLocal}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#171C28] px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-[#1E2536]"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{savedNotice ? 'Saved Locally' : 'Save to Projects'}</span>
                  </button>
                </div>
              ) : null}
            </div>

            {isGenerating ? (
              <div className="mt-5 space-y-3" aria-live="polite" aria-busy="true">
                <div className="h-4 w-3/4 animate-pulse rounded bg-[#171C28]" />
                <div className="h-4 w-full animate-pulse rounded bg-[#171C28]" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-[#171C28]" />
                <div className="h-24 w-full animate-pulse rounded bg-[#171C28]" />
              </div>
            ) : generatedOutput ? (
              <pre className="mt-4 max-h-[460px] flex-1 overflow-auto rounded-lg border border-[#232A3B] bg-[#090B10] p-4 font-mono text-xs leading-relaxed text-[#E2E8F0] whitespace-pre-wrap">
                {generatedOutput}
              </pre>
            ) : (
              <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-[#232A3B] bg-[#090B10] p-8 text-center">
                <p className="text-sm font-medium text-[#F1F5F9]">No generation run yet</p>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-[#94A3B8]">
                  Select any of the 27 Agenticle profiles (such as RepoMan, SecretaryBot, or Puff)
                  and submit a request. Outputs are returned on demand from your selected backend
                  (<code className="font-mono">gemini-4-hydrogen</code> or Local Ollama) with no
                  silent fallbacks.
                </p>
              </div>
            )}
          </section>
        </div>
      ) : null}

      {/* TAB 3: CAPTAIN PLANIT (Instructions ONLY — Strict Rule 6) */}
      {activeTab === 'planit' ? (
        <div className="space-y-6">
          <div
            role="note"
            className="flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-5 py-4 text-xs leading-relaxed text-amber-100"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <div>
              <p className="font-semibold text-amber-200">
                CAPTAIN PLANIT Guardrail — Instructions Only (No Command Execution)
              </p>
              <p className="mt-0.5 text-amber-100/90">
                CAPTAIN PLANIT generates step-by-step manual deployment runbooks, Caddy/runit config
                templates, and operator checklists. It never executes shell commands, connects to
                remote hosts, or claims a deployment succeeded.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section
              aria-labelledby="planit-form-heading"
              className="rounded-xl border border-[#232A3B] bg-[#11151E] p-6 lg:col-span-5"
            >
              <h2 id="planit-form-heading" className="text-base font-semibold text-[#F1F5F9]">
                Generate Manual Deployment Guide
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Calls <code className="font-mono">POST /api/federation/planit</code> and stores the
                instruction sheet locally.
              </p>

              <form onSubmit={handleGeneratePlanit} className="mt-5 space-y-4">
                {planitError ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
                  >
                    {planitError}
                  </div>
                ) : null}

                <div>
                  <label htmlFor="planit-name" className="block text-xs font-medium text-[#CBD5E1]">
                    Project Name
                  </label>
                  <input
                    id="planit-name"
                    type="text"
                    value={planitProject}
                    onChange={(e) => setPlanitProject(e.target.value)}
                    placeholder="e.g. Dragon9 Portal Phase 1"
                    className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="planit-host" className="block text-xs font-medium text-[#CBD5E1]">
                    Target Local Host
                  </label>
                  <input
                    id="planit-host"
                    type="text"
                    value={planitHost}
                    onChange={(e) => setPlanitHost(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="planit-domain" className="block text-xs font-medium text-[#CBD5E1]">
                    Target Domain
                  </label>
                  <select
                    id="planit-domain"
                    value={planitDomain}
                    onChange={(e) => setPlanitDomain(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="dragon9.online">dragon9.online</option>
                    <option value="fluidmotiontv.tech">fluidmotiontv.tech</option>
                    <option value="fluidmotiontv.site">fluidmotiontv.site</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="planit-notes" className="block text-xs font-medium text-[#CBD5E1]">
                    Stack &amp; Reverse Proxy Notes
                  </label>
                  <textarea
                    id="planit-notes"
                    rows={4}
                    value={planitNotes}
                    onChange={(e) => setPlanitNotes(e.target.value)}
                    placeholder="Optional notes on ports, runit service paths, Caddyfile routes, or WireGuard..."
                    className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBuildingPlanit}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#090B10] hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isBuildingPlanit ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Drafting Instructions...</span>
                    </>
                  ) : (
                    <span>Generate Instructions (Not Executed)</span>
                  )}
                </button>
              </form>
            </section>

            <section aria-labelledby="planit-guides-heading" className="space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 id="planit-guides-heading" className="text-base font-semibold text-[#F1F5F9]">
                  Saved Instruction Sheets
                </h2>
                <span className="font-mono text-xs text-[#64748B]">
                  Executed: 0 · Manual Review Only
                </span>
              </div>

              {planitGuides.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#232A3B] bg-[#11151E] p-8 text-center">
                  <p className="text-sm font-medium text-[#F1F5F9]">
                    No deployment instruction guides saved yet
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Generate a CAPTAIN PLANIT runbook on the left or load optional sample demo data
                    from the Creator Cockpit.
                  </p>
                </div>
              ) : (
                planitGuides.map((guide) => (
                  <article
                    key={guide.id}
                    className="space-y-4 rounded-xl border border-[#232A3B] bg-[#11151E] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#232A3B] pb-3.5">
                      <div>
                        <p className="font-mono text-xs text-[#94A3B8]">
                          {guide.domain} · {guide.targetHost} · Not Executed
                          {guide.isDemo ? ' · Sample Data' : ''}
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-[#F1F5F9]">
                          {guide.projectName}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#94A3B8]">{guide.summary}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              `${guide.instructionsMarkdown}\n\n${guide.configSnippet}`,
                              guide.id,
                            )
                          }
                          aria-label={`Copy guide ${guide.projectName}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#232A3B] text-[#94A3B8] hover:bg-[#171C28] hover:text-[#F1F5F9]"
                        >
                          {copiedGuideId === guide.id ? (
                            <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Copy className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePlanitGuide(guide.id)}
                          aria-label={`Delete guide ${guide.projectName}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#232A3B] text-[#94A3B8] hover:bg-red-500/10 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-[#CBD5E1]">Manual Operator Steps</p>
                      <pre className="mt-2 overflow-x-auto rounded-lg border border-[#232A3B] bg-[#090B10] p-3.5 font-mono text-xs leading-relaxed text-[#E2E8F0] whitespace-pre-wrap">
                        {guide.instructionsMarkdown}
                      </pre>
                    </div>

                    {guide.configSnippet ? (
                      <div>
                        <p className="text-xs font-medium text-[#CBD5E1]">Configuration Template</p>
                        <pre className="mt-2 overflow-x-auto rounded-lg border border-[#232A3B] bg-[#090B10] p-3.5 font-mono text-xs leading-relaxed text-cyan-200 whitespace-pre-wrap">
                          {guide.configSnippet}
                        </pre>
                      </div>
                    ) : null}

                    {guide.checklist.length > 0 ? (
                      <div>
                        <p className="text-xs font-medium text-[#CBD5E1]">
                          Manual Verification Checklist (Local Operator Tracking Only)
                        </p>
                        <ul className="mt-2 space-y-2">
                          {guide.checklist.map((item) => (
                            <li key={item.id}>
                              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#CBD5E1]">
                                <input
                                  type="checkbox"
                                  checked={item.checked}
                                  onChange={() => onToggleChecklistItem(guide.id, item.id)}
                                  className="mt-0.5 h-4 w-4 rounded border-[#334155] bg-[#090B10] text-cyan-400 focus:ring-cyan-400"
                                />
                                <span
                                  className={
                                    item.checked ? 'text-[#64748B] line-through' : 'text-[#CBD5E1]'
                                  }
                                >
                                  {item.label}
                                </span>
                              </label>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <p className="border-t border-[#232A3B] pt-3 text-xs text-amber-200/80">
                      {guide.disclaimer}
                    </p>
                  </article>
                ))
              )}
            </section>
          </div>
        </div>
      ) : null}

      {/* TAB 4: Infrastructure & Coastal Feeds (Honest Disconnected Empty State) */}
      {activeTab === 'infrastructure' ? (
        <section aria-labelledby="infra-feeds-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="infra-feeds-heading" className="text-base font-semibold text-[#F1F5F9]">
              Grid, Hardware &amp; Coastal Feeds
            </h2>
            <span className="font-mono text-xs text-[#64748B]">
              Disconnected in Phase 1 · Zero Simulated Telemetry
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                name: 'Taupo-Lights Atmospheric Grid',
                detail: 'No atmospheric telemetry endpoint connected in Phase 1.',
              },
              {
                name: 'Argon-D9-XHardware Nodes',
                detail:
                  'Local nodes (dragon9 desktop, dragon9top laptop, Android Termux) are not polled by the browser in Phase 1.',
              },
              {
                name: 'Te-Puaha-o-Waikato-Boardriders-Club',
                detail:
                  'Coastal surf and safety feed is not wired to an external marine API yet.',
              },
            ].map((feed) => (
              <div
                key={feed.name}
                className="rounded-xl border border-dashed border-[#232A3B] bg-[#11151E] p-5"
              >
                <p className="font-mono text-xs text-[#64748B]">Disconnected</p>
                <h3 className="mt-1.5 text-sm font-semibold text-[#F1F5F9]">{feed.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{feed.detail}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Local projects for dragon9.online */}
      <section aria-labelledby="dragon9-projects-heading" className="space-y-3">
        <h2 id="dragon9-projects-heading" className="text-base font-semibold text-[#F1F5F9]">
          Saved Projects for dragon9.online
        </h2>
        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#232A3B] bg-[#11151E] p-6 text-sm text-[#94A3B8]">
            No local projects assigned to dragon9.online yet. Generate one in Federation Generator
            or click New Project in the top bar.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col justify-between rounded-xl border border-[#232A3B] bg-[#11151E] p-5"
              >
                <div className="space-y-1.5">
                  <p className="text-xs text-[#94A3B8]">
                    {project.persona} · Updated {new Date(project.updatedAt).toLocaleDateString()}
                    {project.isDemo ? ' · Sample Data' : ''}
                  </p>
                  <h3 className="text-sm font-semibold text-[#F1F5F9]">{project.title}</h3>
                  <p className="text-xs leading-relaxed text-[#94A3B8]">
                    {project.summary || 'No summary provided.'}
                  </p>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onEditProject(project)}
                    className="min-h-[36px] rounded-lg border border-[#232A3B] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C28]"
                  >
                    Open / Edit
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
