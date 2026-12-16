import { Plus } from 'lucide-react';
import { HARMONIC_PRICING_TIERS } from '../types/workspace';
import type { CreatorProject } from '../types/workspace';

interface SiteNodeViewProps {
  projects: CreatorProject[];
  onNewProject: () => void;
  onEditProject: (project: CreatorProject) => void;
}

const PLANNED_PUBLICATIONS = [
  {
    title: 'Distinguished Thoughts',
    author: 'Dr. Agonine',
    category: 'Digital Ebook',
    harmonicTier: '$18',
    note: 'Planned storefront title — checkout wiring deferred to later phase.',
  },
  {
    title: 'The Fluid Motion of the Future',
    author: 'Fluid Motion TV Editorial',
    category: 'Digital Ebook',
    harmonicTier: '$27',
    note: 'Planned digital publication under harmonic pricing rules.',
  },
  {
    title: 'Ice-Plant Seasonal Showcase',
    author: 'Fluid Motion TV Studio',
    category: 'Curated Digital Asset Pack',
    harmonicTier: '$54',
    note: 'Seasonal creative showcase — no raw software code or automation scripts sold publicly.',
  },
];

export function SiteNodeView({
  projects,
  onNewProject,
  onEditProject,
}: SiteNodeViewProps) {
  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-[#232A3B] pb-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-amber-400">
            Node 2 · Harmonic Media &amp; Catalog Architecture
          </p>
          <h1 className="font-mono text-2xl font-semibold text-[#F1F5F9]">
            fluidmotiontv.site
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Phase 1 documents your commercial pricing rules, planned digital catalog, and local
            media briefs. Interactive audio synthesis and live checkout are deferred to later phases.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewProject}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-[#232A3B] bg-[#11151E] px-4 py-2 text-sm font-medium text-[#F1F5F9] hover:bg-[#171C28] whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <span>Add Site Project</span>
        </button>
      </header>

      {/* Harmonic Pricing & Commercial Rules */}
      <section
        aria-labelledby="commercial-rules-heading"
        className="rounded-xl border border-[#232A3B] bg-[#11151E] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="commercial-rules-heading" className="text-base font-semibold text-[#F1F5F9]">
            Storefront &amp; Harmonic Pricing Specification
          </h2>
          <span className="font-mono text-xs text-[#64748B]">
            Checkout Disconnected in Phase 1
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-[#232A3B] bg-[#090B10] p-4">
            <p className="text-xs font-medium text-[#94A3B8]">Approved Harmonic Tiers</p>
            <p className="mt-2 font-mono text-xs leading-relaxed tabular-nums text-[#F1F5F9]">
              {HARMONIC_PRICING_TIERS.map((tier) => `$${tier}`).join(' · ')}
            </p>
            <p className="mt-2 text-xs text-[#64748B]">
              Strict multiples of 3 and 9 only.
            </p>
          </div>

          <div className="rounded-lg border border-[#232A3B] bg-[#090B10] p-4">
            <p className="text-xs font-medium text-[#94A3B8]">PayPal Routing Target</p>
            <p className="mt-2 font-mono text-sm text-[#F1F5F9]">
              fluidmotion.tv@gmail.com
            </p>
            <p className="mt-2 text-xs text-[#64748B]">
              Exclusive payment destination once storefront checkout is enabled.
            </p>
          </div>

          <div className="rounded-lg border border-[#232A3B] bg-[#090B10] p-4">
            <p className="text-xs font-medium text-[#94A3B8]">Public Product Scope</p>
            <p className="mt-2 text-sm font-medium text-[#F1F5F9]">
              Digital Ebooks &amp; Curated Assets
            </p>
            <p className="mt-2 text-xs text-[#64748B]">
              Raw software code and backend automation scripts remain strictly restricted.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto border-t border-[#232A3B] pt-5">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#232A3B] text-xs font-medium text-[#94A3B8]">
                <th className="pb-2.5 pr-4">Planned Title</th>
                <th className="pb-2.5 pr-4">Category</th>
                <th className="pb-2.5 pr-4 text-right">Harmonic Tier</th>
                <th className="pb-2.5">Phase 1 State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232A3B]">
              {PLANNED_PUBLICATIONS.map((item) => (
                <tr key={item.title}>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-[#F1F5F9]">{item.title}</p>
                    <p className="text-xs text-[#94A3B8]">{item.author}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#CBD5E1]">{item.category}</td>
                  <td className="py-3 pr-4 text-right font-mono text-xs tabular-nums text-amber-300">
                    {item.harmonicTier}
                  </td>
                  <td className="py-3 text-xs text-[#94A3B8]">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Deferred Harmonic Audio Deck Slot */}
      <section
        aria-labelledby="audio-roadmap-heading"
        className="rounded-xl border border-dashed border-[#232A3B] bg-[#11151E] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="audio-roadmap-heading" className="text-base font-semibold text-[#F1F5F9]">
            Unisounds 432Hz / 528Hz &amp; Symphony Remix Deck
          </h2>
          <span className="font-mono text-xs text-[#64748B]">
            Deferred to Phase 2 · Not Active Yet
          </span>
        </div>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-[#94A3B8]">
          The Web Audio API 432Hz/528Hz harmonic synthesizer and modular Symphony stem mixer
          (seeded with <em>Peace to the World</em>) will be built in Phase 2 after Phase 1 sign-off.
        </p>
      </section>

      {/* Local projects for fluidmotiontv.site */}
      <section aria-labelledby="site-projects-heading" className="space-y-3">
        <h2 id="site-projects-heading" className="text-base font-semibold text-[#F1F5F9]">
          Saved Projects for fluidmotiontv.site
        </h2>
        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#232A3B] bg-[#11151E] p-6 text-sm text-[#94A3B8]">
            No local projects assigned to fluidmotiontv.site yet.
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
