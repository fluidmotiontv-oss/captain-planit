import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Compass,
  Cpu,
  Database,
  LayoutGrid,
  Menu,
  Music,
  Plus,
  X,
} from 'lucide-react';
import type { NavSection } from '../types/workspace';

interface StudioShellProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onNewProject: () => void;
  projectCounts: {
    total: number;
    tech: number;
    site: number;
    dragon9: number;
  };
  children: ReactNode;
}

const SECTION_META: Record<NavSection, { group: string; title: string }> = {
  cockpit: { group: 'Workspace', title: 'Creator Cockpit' },
  tech: { group: 'Sovereign Nodes', title: 'fluidmotiontv.tech' },
  site: { group: 'Sovereign Nodes', title: 'fluidmotiontv.site' },
  dragon9: { group: 'Sovereign Nodes', title: 'dragon9.online' },
  vault: { group: 'Local Storage', title: 'JSON Vault' },
};

export function StudioShell({
  activeSection,
  onSelectSection,
  onNewProject,
  projectCounts,
  children,
}: StudioShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavigate = (section: NavSection) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  const navItems: Array<{
    id: NavSection;
    label: string;
    sublabel?: string;
    count?: number;
    group: 'primary' | 'nodes' | 'storage';
    icon: typeof LayoutGrid;
  }> = [
    {
      id: 'cockpit',
      label: 'Creator Cockpit',
      group: 'primary',
      count: projectCounts.total,
      icon: LayoutGrid,
    },
    {
      id: 'tech',
      label: 'fluidmotiontv.tech',
      sublabel: 'Spatial & Viral',
      group: 'nodes',
      count: projectCounts.tech,
      icon: Compass,
    },
    {
      id: 'site',
      label: 'fluidmotiontv.site',
      sublabel: 'Harmonic & Catalog',
      group: 'nodes',
      count: projectCounts.site,
      icon: Music,
    },
    {
      id: 'dragon9',
      label: 'dragon9.online',
      sublabel: 'Federation & PLANIT',
      group: 'nodes',
      count: projectCounts.dragon9,
      icon: Cpu,
    },
    {
      id: 'vault',
      label: 'Local JSON Vault',
      sublabel: 'Import & Export',
      group: 'storage',
      icon: Database,
    },
  ];

  const renderNavGroup = (group: 'primary' | 'nodes' | 'storage', heading: string) => {
    const items = navItems.filter((item) => item.group === group);
    return (
      <div className="space-y-1">
        <p className="px-3 pb-1 text-xs font-medium text-[#64748B]">{heading}</p>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full min-h-[42px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                isActive
                  ? 'bg-[#171C28] text-[#F1F5F9] font-medium'
                  : 'text-[#94A3B8] hover:bg-[#11151E] hover:text-[#F1F5F9]'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-cyan-400' : 'text-[#64748B] group-hover:text-[#94A3B8]'
                  }`}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block truncate whitespace-nowrap">{item.label}</span>
                  {item.sublabel ? (
                    <span className="block truncate text-xs text-[#64748B]">{item.sublabel}</span>
                  ) : null}
                </span>
              </span>
              {typeof item.count === 'number' ? (
                <span className="shrink-0 font-mono text-xs tabular-nums text-[#64748B]">
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  };

  const currentMeta = SECTION_META[activeSection];

  return (
    <div className="flex min-h-screen bg-[#090B10] text-[#F1F5F9]">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary studio navigation"
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#232A3B] lg:bg-[#0C0F17]"
      >
        <div className="flex h-14 items-center border-b border-[#232A3B] px-5">
          <button
            type="button"
            onClick={() => handleNavigate('cockpit')}
            className="font-display text-base font-semibold tracking-tight text-[#F1F5F9] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            Dragon9 Studio
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {renderNavGroup('primary', 'Overview')}
          {renderNavGroup('nodes', 'Sovereign Domains')}
          {renderNavGroup('storage', 'Portability')}
        </nav>

        <div className="border-t border-[#232A3B] px-4 py-3.5 text-xs text-[#64748B]">
          <p className="font-medium text-[#94A3B8]">Phase 1 · Local-First</p>
          <p className="mt-0.5">Browser storage only · Zero tracking</p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Studio navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[#232A3B] bg-[#0C0F17]">
            <div className="flex h-14 items-center justify-between border-b border-[#232A3B] px-4">
              <span className="font-display text-base font-semibold text-[#F1F5F9] whitespace-nowrap">
                Dragon9 Studio
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#171C28] hover:text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
              {renderNavGroup('primary', 'Overview')}
              {renderNavGroup('nodes', 'Sovereign Domains')}
              {renderNavGroup('storage', 'Portability')}
            </nav>
            <div className="border-t border-[#232A3B] px-4 py-3.5 text-xs text-[#64748B]">
              Phase 1 · Local storage only
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#232A3B] bg-[#090B10]/95 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#232A3B] text-[#94A3B8] hover:bg-[#11151E] hover:text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-cyan-400 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-[#64748B] sm:inline whitespace-nowrap">
                {currentMeta.group}
              </span>
              <span className="hidden text-[#334155] sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-medium text-[#F1F5F9] whitespace-nowrap">
                {currentMeta.title}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onNewProject}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#090B10] transition-colors duration-150 hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>New Project</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
