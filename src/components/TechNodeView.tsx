import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import type {
  ContentDraft,
  ContentPlatform,
  CreatorProject,
} from '../types/workspace';

interface TechNodeViewProps {
  projects: CreatorProject[];
  drafts: ContentDraft[];
  onAddDraft: (draft: Omit<ContentDraft, 'id' | 'createdAt'>) => void;
  onToggleDraftStatus: (id: string) => void;
  onDeleteDraft: (id: string) => void;
  onNewProject: () => void;
  onEditProject: (project: CreatorProject) => void;
}

const PLATFORMS: ContentPlatform[] = ['YouTube', 'X', 'Reels', 'TikTok', 'Fediverse'];

export function TechNodeView({
  projects,
  drafts,
  onAddDraft,
  onToggleDraftStatus,
  onDeleteDraft,
  onNewProject,
  onEditProject,
}: TechNodeViewProps) {
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<ContentPlatform>('YouTube');
  const [hook, setHook] = useState('');
  const [body, setBody] = useState('');
  const [formError, setFormError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCreateDraft = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !hook.trim()) {
      setFormError('Title and opening hook are required to save a local draft.');
      return;
    }
    onAddDraft({
      title: title.trim(),
      targetPlatform: platform,
      hook: hook.trim(),
      body: body.trim(),
      status: 'Draft',
    });
    setTitle('');
    setHook('');
    setBody('');
    setFormError('');
  };

  const handleCopyDraft = async (draft: ContentDraft) => {
    const text = `${draft.title}\n\n${draft.hook}\n\n${draft.body}`.trim();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(draft.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === draft.id ? null : prev)), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-[#232A3B] pb-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-cyan-400">
            Node 1 · Spatial &amp; Viral Growth
          </p>
          <h1 className="font-mono text-2xl font-semibold text-[#F1F5F9]">
            fluidmotiontv.tech
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Manage local-first cross-platform content drafts and track spatial specifications.
            External social publishing APIs and live viral telemetry are not connected in Phase 1.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewProject}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-[#232A3B] bg-[#11151E] px-4 py-2 text-sm font-medium text-[#F1F5F9] hover:bg-[#171C28] whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          <span>Add Tech Project</span>
        </button>
      </header>

      {/* Preserved Phase 2 Requirement: FlowTouch 3D + Kombucha Easter Egg */}
      <section
        aria-labelledby="flowtouch-roadmap-heading"
        className="rounded-xl border border-[#232A3B] bg-[#11151E] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="flowtouch-roadmap-heading" className="text-base font-semibold text-[#F1F5F9]">
            FlowTouch 3D Spatial Viewer &amp; Kombucha Easter Egg
          </h2>
          <span className="font-mono text-xs text-amber-300">
            Deferred to Phase 2 · Requirement Preserved
          </span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#94A3B8]">
          Interactive 3D rendering is intentionally held for Phase 2 so Phase 1 stays focused on
          verified core architecture. The following spatial modules are locked into the Phase 2
          backlog:
        </p>
        <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-[#232A3B] pt-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-[#F1F5F9]">FlowTouch 3D &amp; Armillary Globe</dt>
            <dd className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              Three.js PBR viewport with studio environment lighting, smooth camera presets, and
              collapsible bottom dock.
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#F1F5F9]">Kombucha Easter Egg (Preserved)</dt>
            <dd className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              Discoverable interactive trigger transforming the central orbital core into a glowing
              fermented Kombucha vessel with rising bubbles.
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#F1F5F9]">Infinity Flow &amp; Motion Canvas</dt>
            <dd className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              Orbital motion rings and visual scene modes for creator showreels and visual hooks.
            </dd>
          </div>
        </dl>
      </section>

      {/* Local Cross-Platform Draft Composer & Queue */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="draft-composer-heading"
          className="rounded-xl border border-[#232A3B] bg-[#11151E] p-6 lg:col-span-5"
        >
          <h2 id="draft-composer-heading" className="text-base font-semibold text-[#F1F5F9]">
            Local Content Draft Composer
          </h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Saved strictly to local browser storage. Nothing is published externally.
          </p>

          <form onSubmit={handleCreateDraft} className="mt-5 space-y-4">
            {formError ? (
              <div
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs text-red-200"
              >
                {formError}
              </div>
            ) : null}

            <div>
              <label htmlFor="draft-title" className="block text-xs font-medium text-[#CBD5E1]">
                Draft Title
              </label>
              <input
                id="draft-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Phase 1 Local-First Demo Clip"
                className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="draft-platform" className="block text-xs font-medium text-[#CBD5E1]">
                Target Platform (Label Only)
              </label>
              <select
                id="draft-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as ContentPlatform)}
                className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
              >
                {PLATFORMS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="draft-hook" className="block text-xs font-medium text-[#CBD5E1]">
                Opening Hook
              </label>
              <input
                id="draft-hook"
                type="text"
                value={hook}
                onChange={(e) => setHook(e.target.value)}
                placeholder="First sentence to capture creator attention"
                className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="draft-body" className="block text-xs font-medium text-[#CBD5E1]">
                Body Copy / Script Notes
              </label>
              <textarea
                id="draft-body"
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Draft your post body, shot list, or tags..."
                className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="min-h-[40px] w-full rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#090B10] hover:bg-cyan-300"
            >
              Save Local Draft
            </button>
          </form>
        </section>

        <section
          aria-labelledby="draft-queue-heading"
          className="rounded-xl border border-[#232A3B] bg-[#11151E] p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 id="draft-queue-heading" className="text-base font-semibold text-[#F1F5F9]">
                Offline Publishing Drafts
              </h2>
              <p className="mt-0.5 text-xs text-[#94A3B8]">
                {drafts.length} {drafts.length === 1 ? 'draft' : 'drafts'} stored locally · No
                external accounts connected
              </p>
            </div>
          </div>

          {drafts.length === 0 ? (
            <div className="mt-5 rounded-lg border border-dashed border-[#232A3B] bg-[#090B10] p-8 text-center">
              <p className="text-sm font-medium text-[#F1F5F9]">No content drafts saved yet</p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Use the composer on the left to draft hooks and copy locally before connecting
                publishing channels in a future phase.
              </p>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-[#232A3B] border-t border-[#232A3B]">
              {drafts.map((draft) => (
                <li key={draft.id} className="py-4 first:pt-4 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs text-[#94A3B8]">
                        {draft.targetPlatform} · {draft.status}
                        {draft.isDemo ? ' · Sample Data' : ''}
                      </p>
                      <h3 className="text-sm font-semibold text-[#F1F5F9]">{draft.title}</h3>
                      <p className="text-xs font-medium text-[#CBD5E1]">{draft.hook}</p>
                      {draft.body ? (
                        <p className="text-xs leading-relaxed text-[#94A3B8]">{draft.body}</p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleDraftStatus(draft.id)}
                        className="min-h-[36px] rounded-lg border border-[#232A3B] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C28] whitespace-nowrap"
                      >
                        {draft.status === 'Ready' ? 'Mark Draft' : 'Mark Ready'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyDraft(draft)}
                        aria-label={`Copy ${draft.title}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#171C28] hover:text-[#F1F5F9]"
                      >
                        {copiedId === draft.id ? (
                          <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(draft.id)}
                        aria-label={`Delete ${draft.title}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-red-500/10 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Domain-scoped projects */}
      <section aria-labelledby="tech-projects-heading" className="space-y-3">
        <h2 id="tech-projects-heading" className="text-base font-semibold text-[#F1F5F9]">
          Saved Projects for fluidmotiontv.tech
        </h2>
        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#232A3B] bg-[#11151E] p-6 text-sm text-[#94A3B8]">
            No local projects assigned to fluidmotiontv.tech yet.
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
