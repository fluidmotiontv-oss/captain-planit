import { useEffect, useMemo, useState } from 'react';
import { CreatorCockpit } from './components/CreatorCockpit';
import { Dragon9NodeView } from './components/Dragon9NodeView';
import { ProjectModal } from './components/ProjectModal';
import { SiteNodeView } from './components/SiteNodeView';
import { StudioShell } from './components/StudioShell';
import { TechNodeView } from './components/TechNodeView';
import { VaultView } from './components/VaultView';
import {
  DEMO_SAMPLE_DRAFTS,
  DEMO_SAMPLE_PLANIT_GUIDES,
  DEMO_SAMPLE_PROJECTS,
} from './data/sampleDemoData';
import { fetchOllamaStatus, fetchServerHealth } from './lib/api';
import {
  createEmptyWorkspace,
  exportWorkspaceToFile,
  loadWorkspace,
  mergeWorkspaces,
  saveWorkspace,
} from './lib/storage';
import type {
  AgentPersona,
  AgenticleProfile,
  ContentDraft,
  CreatorProject,
  DeploymentGuide,
  DomainNodeId,
  NavSection,
  OllamaStatus,
  ServerHealth,
  WorkspaceState,
} from './types/workspace';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('cockpit');
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadWorkspace());
  const [serverHealth, setServerHealth] = useState<ServerHealth | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [ollamaStatus, setOllamaStatus] = useState<OllamaStatus | null>(null);
  const [checkingOllama, setCheckingOllama] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<CreatorProject | null>(null);
  const [modalDefaultDomain, setModalDefaultDomain] = useState<DomainNodeId>('dragon9');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveWorkspace(workspace);
  }, [workspace]);

  const refreshOllama = async () => {
    setCheckingOllama(true);
    try {
      const status = await fetchOllamaStatus();
      setOllamaStatus(status);
    } catch (err) {
      setOllamaStatus({
        reachable: false,
        baseUrl: serverHealth?.ollamaBaseUrl ?? 'http://127.0.0.1:11434',
        defaultModel: serverHealth?.ollamaDefaultModel ?? 'qwen2.5-coder:7b',
        models: [],
        checkedAt: new Date().toISOString(),
        error: err instanceof Error ? err.message : 'Unable to probe /api/ollama/status',
      });
    } finally {
      setCheckingOllama(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchServerHealth()
      .then((health) => {
        if (!cancelled) {
          setServerHealth(health);
          setHealthError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setHealthError(err instanceof Error ? err.message : 'Unable to reach /api/health');
        }
      });

    fetchOllamaStatus()
      .then((status) => {
        if (!cancelled) {
          setOllamaStatus(status);
        }
      })
      .catch(() => {
        // Handled cleanly as null/offline until manual recheck
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2800);
  };

  const projectCounts = useMemo(
    () => ({
      total: workspace.projects.length,
      tech: workspace.projects.filter((p) => p.domainNode === 'tech').length,
      site: workspace.projects.filter((p) => p.domainNode === 'site').length,
      dragon9: workspace.projects.filter((p) => p.domainNode === 'dragon9').length,
    }),
    [workspace.projects],
  );

  const handleOpenNewProject = (domain?: DomainNodeId) => {
    setEditingProject(null);
    const inferredDomain: DomainNodeId =
      domain ??
      (activeSection === 'tech' || activeSection === 'site' || activeSection === 'dragon9'
        ? activeSection
        : 'dragon9');
    setModalDefaultDomain(inferredDomain);
    setModalOpen(true);
  };

  const handleEditProject = (project: CreatorProject) => {
    setEditingProject(project);
    setModalDefaultDomain(project.domainNode);
    setModalOpen(true);
  };

  const handleSaveProject = (data: {
    id?: string;
    title: string;
    domainNode: DomainNodeId;
    persona: AgentPersona;
    summary: string;
    content: string;
    tags: string[];
  }) => {
    const now = new Date().toISOString();
    setWorkspace((prev) => {
      if (data.id) {
        return {
          ...prev,
          updatedAt: now,
          projects: prev.projects.map((p) =>
            p.id === data.id
              ? {
                  ...p,
                  title: data.title,
                  domainNode: data.domainNode,
                  persona: data.persona,
                  summary: data.summary,
                  content: data.content,
                  tags: data.tags,
                  isDemo: false,
                  updatedAt: now,
                }
              : p,
          ),
        };
      }

      const created: CreatorProject = {
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: data.title,
        domainNode: data.domainNode,
        persona: data.persona,
        summary: data.summary,
        content: data.content,
        tags: data.tags,
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...prev,
        updatedAt: now,
        projects: [created, ...prev.projects],
      };
    });
    showToast(data.id ? 'Project updated locally.' : 'Project saved to local storage.');
  };

  const handleDeleteProject = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      projects: prev.projects.filter((p) => p.id !== id),
    }));
    showToast('Project removed from local storage.');
  };

  const handleAddDraft = (draft: Omit<ContentDraft, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    const created: ContentDraft = {
      ...draft,
      id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      isDemo: false,
      createdAt: now,
    };
    setWorkspace((prev) => ({
      ...prev,
      updatedAt: now,
      contentDrafts: [created, ...prev.contentDrafts],
    }));
    showToast('Content draft saved locally.');
  };

  const handleToggleDraftStatus = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      contentDrafts: prev.contentDrafts.map((d) =>
        d.id === id ? { ...d, status: d.status === 'Ready' ? 'Draft' : 'Ready' } : d,
      ),
    }));
  };

  const handleDeleteDraft = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      contentDrafts: prev.contentDrafts.filter((d) => d.id !== id),
    }));
    showToast('Draft deleted.');
  };

  const handleSavePlanitGuide = (guide: Omit<DeploymentGuide, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    const created: DeploymentGuide = {
      ...guide,
      id: `planit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      executed: false,
      isDemo: false,
      createdAt: now,
    };
    setWorkspace((prev) => ({
      ...prev,
      updatedAt: now,
      planitGuides: [created, ...prev.planitGuides],
    }));
    showToast('CAPTAIN PLANIT instruction guide saved locally (not executed).');
  };

  const handleToggleChecklistItem = (guideId: string, itemId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      planitGuides: prev.planitGuides.map((g) =>
        g.id === guideId
          ? {
              ...g,
              checklist: g.checklist.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item,
              ),
            }
          : g,
      ),
    }));
  };

  const handleDeletePlanitGuide = (guideId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      planitGuides: prev.planitGuides.filter((g) => g.id !== guideId),
    }));
    showToast('Instruction guide deleted.');
  };

  const handleUpdateAgenticle = (updated: AgenticleProfile) => {
    const now = new Date().toISOString();
    setWorkspace((prev) => ({
      ...prev,
      updatedAt: now,
      agenticles: prev.agenticles.map((item) =>
        item.slotNumber === updated.slotNumber ? { ...updated, updatedAt: now } : item,
      ),
    }));
    showToast(`Saved Slot ${String(updated.slotNumber).padStart(2, '0')} (${updated.name}).`);
  };

  const handleToggleDemoData = () => {
    const now = new Date().toISOString();
    setWorkspace((prev) => {
      if (prev.demoModeActive) {
        return {
          ...prev,
          demoModeActive: false,
          updatedAt: now,
          projects: prev.projects.filter((p) => !p.isDemo),
          contentDrafts: prev.contentDrafts.filter((d) => !d.isDemo),
          planitGuides: prev.planitGuides.filter((g) => !g.isDemo),
        };
      }

      const demoState: WorkspaceState = {
        schemaVersion: 1,
        demoModeActive: true,
        updatedAt: now,
        projects: DEMO_SAMPLE_PROJECTS,
        contentDrafts: DEMO_SAMPLE_DRAFTS,
        planitGuides: DEMO_SAMPLE_PLANIT_GUIDES,
        agenticles: prev.agenticles,
      };
      return {
        ...mergeWorkspaces(prev, demoState),
        demoModeActive: true,
      };
    });
    showToast(
      workspace.demoModeActive
        ? 'Sample demo data cleared.'
        : 'Sample demo data loaded (clearly labelled).',
    );
  };

  const handleImportWorkspace = (incoming: WorkspaceState, mode: 'merge' | 'replace') => {
    setWorkspace((prev) =>
      mode === 'replace' ? incoming : mergeWorkspaces(prev, incoming),
    );
    showToast(`Workspace imported (${mode} mode).`);
  };

  const handleResetAll = () => {
    setWorkspace(createEmptyWorkspace());
    showToast('Local workspace reset.');
  };

  return (
    <>
      <StudioShell
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onNewProject={() => handleOpenNewProject()}
        projectCounts={projectCounts}
      >
        {activeSection === 'cockpit' ? (
          <CreatorCockpit
            workspace={workspace}
            serverHealth={serverHealth}
            ollamaStatus={ollamaStatus}
            healthError={healthError}
            onNavigate={setActiveSection}
            onNewProject={handleOpenNewProject}
            onEditProject={handleEditProject}
            onDeleteProject={handleDeleteProject}
            onToggleDemoData={handleToggleDemoData}
            onExportJson={() => {
              exportWorkspaceToFile(workspace);
              showToast('Workspace JSON exported.');
            }}
          />
        ) : null}

        {activeSection === 'tech' ? (
          <TechNodeView
            projects={workspace.projects.filter((p) => p.domainNode === 'tech')}
            drafts={workspace.contentDrafts}
            onAddDraft={handleAddDraft}
            onToggleDraftStatus={handleToggleDraftStatus}
            onDeleteDraft={handleDeleteDraft}
            onNewProject={() => handleOpenNewProject('tech')}
            onEditProject={handleEditProject}
          />
        ) : null}

        {activeSection === 'site' ? (
          <SiteNodeView
            projects={workspace.projects.filter((p) => p.domainNode === 'site')}
            onNewProject={() => handleOpenNewProject('site')}
            onEditProject={handleEditProject}
          />
        ) : null}

        {activeSection === 'dragon9' ? (
          <Dragon9NodeView
            projects={workspace.projects.filter((p) => p.domainNode === 'dragon9')}
            planitGuides={workspace.planitGuides}
            agenticles={workspace.agenticles}
            serverHealth={serverHealth}
            ollamaStatus={ollamaStatus}
            checkingOllama={checkingOllama}
            onRefreshOllama={refreshOllama}
            onUpdateAgenticle={handleUpdateAgenticle}
            onSaveProjectFromGeneration={(data) => handleSaveProject(data)}
            onSavePlanitGuide={handleSavePlanitGuide}
            onToggleChecklistItem={handleToggleChecklistItem}
            onDeletePlanitGuide={handleDeletePlanitGuide}
            onEditProject={handleEditProject}
          />
        ) : null}

        {activeSection === 'vault' ? (
          <VaultView
            workspace={workspace}
            onImportWorkspace={handleImportWorkspace}
            onToggleDemoData={handleToggleDemoData}
            onResetAll={handleResetAll}
          />
        ) : null}
      </StudioShell>

      <ProjectModal
        isOpen={modalOpen}
        editingProject={editingProject}
        defaultDomain={modalDefaultDomain}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveProject}
      />

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#232A3B] bg-[#171C28] px-4 py-2.5 text-xs font-medium text-[#F1F5F9] shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </>
  );
}
