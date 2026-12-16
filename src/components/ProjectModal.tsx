import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { AgentPersona, CreatorProject, DomainNodeId } from '../types/workspace';

interface ProjectModalProps {
  isOpen: boolean;
  editingProject: CreatorProject | null;
  defaultDomain?: DomainNodeId;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    domainNode: DomainNodeId;
    persona: AgentPersona;
    summary: string;
    content: string;
    tags: string[];
  }) => void;
}

export function ProjectModal({
  isOpen,
  editingProject,
  defaultDomain = 'dragon9',
  onClose,
  onSave,
}: ProjectModalProps) {
  const [title, setTitle] = useState('');
  const [domainNode, setDomainNode] = useState<DomainNodeId>(defaultDomain);
  const [persona, setPersona] = useState<AgentPersona>('manual');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingProject) {
      setTitle(editingProject.title);
      setDomainNode(editingProject.domainNode);
      setPersona(editingProject.persona);
      setSummary(editingProject.summary);
      setContent(editingProject.content);
      setTagsInput(editingProject.tags.join(', '));
    } else {
      setTitle('');
      setDomainNode(defaultDomain);
      setPersona('manual');
      setSummary('');
      setContent('');
      setTagsInput('');
    }
    setError('');
  }, [isOpen, editingProject, defaultDomain]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Please enter a project title.');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 10);

    onSave({
      id: editingProject?.id,
      title: title.trim(),
      domainNode,
      persona,
      summary: summary.trim(),
      content: content.trim(),
      tags,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/75"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl rounded-xl border border-[#232A3B] bg-[#11151E] p-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#232A3B] pb-4">
          <h2 id="project-modal-title" className="text-lg font-semibold text-[#F1F5F9]">
            {editingProject ? 'Edit Local Project' : 'Create Local Project'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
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

          <div>
            <label htmlFor="proj-title" className="block text-sm font-medium text-[#CBD5E1]">
              Project Title
            </label>
            <input
              id="proj-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. FlowTouch 3D Lighting Brief"
              className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-domain" className="block text-sm font-medium text-[#CBD5E1]">
                Sovereign Domain
              </label>
              <select
                id="proj-domain"
                value={domainNode}
                onChange={(e) => setDomainNode(e.target.value as DomainNodeId)}
                className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
              >
                <option value="tech">fluidmotiontv.tech (Spatial &amp; Viral)</option>
                <option value="site">fluidmotiontv.site (Harmonic &amp; Catalog)</option>
                <option value="dragon9">dragon9.online (Federation &amp; PLANIT)</option>
              </select>
            </div>

            <div>
              <label htmlFor="proj-persona" className="block text-sm font-medium text-[#CBD5E1]">
                Author / Agent Attribution
              </label>
              <select
                id="proj-persona"
                value={persona}
                onChange={(e) => setPersona(e.target.value as AgentPersona)}
                className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] focus:border-cyan-400 focus:outline-none"
              >
                <option value="manual">Manual Creator Entry</option>
                <option value="gemini">Gemini Architect</option>
                <option value="kimi">Kimi.AI Reviewer</option>
                <option value="superpuff">SuperPuff Generator</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="proj-summary" className="block text-sm font-medium text-[#CBD5E1]">
              Short Summary
            </label>
            <input
              id="proj-summary"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-line goal or scope note"
              className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="proj-content" className="block text-sm font-medium text-[#CBD5E1]">
              Notes, Code, or Specification
            </label>
            <textarea
              id="proj-content"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Stored privately in local browser storage..."
              className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="proj-tags" className="block text-sm font-medium text-[#CBD5E1]">
              Tags (comma-separated)
            </label>
            <input
              id="proj-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. phase-1, caddy, media"
              className="mt-1.5 w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#232A3B] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-[#232A3B] px-4 py-2 text-sm font-medium text-[#CBD5E1] hover:bg-[#171C28] whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-cyan-400 px-5 py-2 text-sm font-semibold text-[#090B10] hover:bg-cyan-300 whitespace-nowrap"
            >
              {editingProject ? 'Save Changes' : 'Save to Local Storage'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
