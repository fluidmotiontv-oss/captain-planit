import {
  TOTAL_AGENTICLE_SLOTS,
  createDefaultAgenticles,
} from '../data/defaultAgenticles';
import type {
  AgenticleProfile,
  ContentDraft,
  CreatorProject,
  DeploymentGuide,
  HumourMode,
  WorkspaceState,
} from '../types/workspace';

export const STORAGE_KEY = 'dragon9_workspace_v1';

export function createEmptyWorkspace(): WorkspaceState {
  return {
    schemaVersion: 1,
    demoModeActive: false,
    updatedAt: new Date().toISOString(),
    projects: [],
    contentDrafts: [],
    planitGuides: [],
    agenticles: createDefaultAgenticles(),
  };
}

export function loadWorkspace(): WorkspaceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyWorkspace();
    const parsed = JSON.parse(raw) as unknown;
    const validated = validateWorkspacePayload(parsed);
    if (!validated.ok) {
      return createEmptyWorkspace();
    }
    return validated.data;
  } catch {
    return createEmptyWorkspace();
  }
}

export function saveWorkspace(state: WorkspaceState): boolean {
  try {
    const payload: WorkspaceState = {
      ...state,
      schemaVersion: 1,
      agenticles: normalizeAgenticles(state.agenticles),
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function exportWorkspaceToFile(state: WorkspaceState): void {
  const payload: WorkspaceState = {
    ...state,
    schemaVersion: 1,
    agenticles: normalizeAgenticles(state.agenticles),
    updatedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `dragon9-workspace-${stamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

type ValidationResult =
  | { ok: true; data: WorkspaceState }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeProject(raw: unknown): CreatorProject | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.title !== 'string') return null;
  const domainNode =
    raw.domainNode === 'tech' || raw.domainNode === 'site' || raw.domainNode === 'dragon9'
      ? raw.domainNode
      : 'dragon9';
  const persona =
    raw.persona === 'gemini' ||
    raw.persona === 'kimi' ||
    raw.persona === 'superpuff' ||
    raw.persona === 'manual'
      ? raw.persona
      : 'manual';
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === 'string').slice(0, 12)
    : [];

  return {
    id: raw.id,
    title: raw.title.trim() || 'Untitled Project',
    domainNode,
    persona,
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    content: typeof raw.content === 'string' ? raw.content : '',
    tags,
    isDemo: Boolean(raw.isDemo),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

function sanitizeDraft(raw: unknown): ContentDraft | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.title !== 'string') return null;
  const validPlatforms = ['YouTube', 'X', 'Reels', 'TikTok', 'Fediverse'] as const;
  const targetPlatform = validPlatforms.includes(raw.targetPlatform as ContentDraft['targetPlatform'])
    ? (raw.targetPlatform as ContentDraft['targetPlatform'])
    : 'YouTube';
  const status = raw.status === 'Ready' ? 'Ready' : 'Draft';

  return {
    id: raw.id,
    title: raw.title.trim() || 'Untitled Draft',
    targetPlatform,
    hook: typeof raw.hook === 'string' ? raw.hook : '',
    body: typeof raw.body === 'string' ? raw.body : '',
    status,
    isDemo: Boolean(raw.isDemo),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  };
}

function sanitizePlanitGuide(raw: unknown): DeploymentGuide | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.projectName !== 'string') return null;
  const checklist = Array.isArray(raw.checklist)
    ? raw.checklist
        .filter((item): item is Record<string, unknown> => isRecord(item) && typeof item.label === 'string')
        .map((item, idx) => ({
          id: typeof item.id === 'string' ? item.id : `chk-${idx}`,
          label: String(item.label),
          checked: Boolean(item.checked),
        }))
    : [];

  return {
    id: raw.id,
    projectName: raw.projectName.trim() || 'Untitled Runbook',
    targetHost: typeof raw.targetHost === 'string' ? raw.targetHost : 'dragon9 (antiX Linux)',
    domain: typeof raw.domain === 'string' ? raw.domain : 'dragon9.online',
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    instructionsMarkdown:
      typeof raw.instructionsMarkdown === 'string' ? raw.instructionsMarkdown : '',
    configSnippet: typeof raw.configSnippet === 'string' ? raw.configSnippet : '',
    checklist,
    executed: false,
    disclaimer:
      typeof raw.disclaimer === 'string'
        ? raw.disclaimer
        : 'Instructions only: CAPTAIN PLANIT does not execute commands or claim deployment succeeded.',
    isDemo: Boolean(raw.isDemo),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  };
}

function sanitizeHumourMode(raw: unknown): HumourMode {
  if (raw === 'ruthlessly_funny' || raw === 'straight' || raw === 'funny') {
    return raw;
  }
  return 'funny';
}

export function normalizeAgenticles(rawList?: unknown): AgenticleProfile[] {
  const defaults = createDefaultAgenticles();
  if (!Array.isArray(rawList)) {
    return defaults;
  }

  const bySlot = new Map<number, AgenticleProfile>();
  for (const def of defaults) {
    bySlot.set(def.slotNumber, def);
  }

  for (const item of rawList) {
    if (!isRecord(item)) continue;
    const slotNum = Number(item.slotNumber);
    if (!Number.isInteger(slotNum) || slotNum < 1 || slotNum > TOTAL_AGENTICLE_SLOTS) continue;

    const fallback = bySlot.get(slotNum)!;
    const padded = String(slotNum).padStart(2, '0');
    const name =
      typeof item.name === 'string' && item.name.trim()
        ? item.name.trim().slice(0, 80)
        : fallback.name;
    const role =
      typeof item.role === 'string' && item.role.trim()
        ? item.role.trim().slice(0, 80)
        : fallback.role;
    const assigned =
      typeof item.assigned === 'boolean'
        ? item.assigned
        : !name.toLowerCase().startsWith('unassigned agenticle');

    bySlot.set(slotNum, {
      slotNumber: slotNum,
      id: `agenticle-${padded}`,
      name,
      role: assigned ? role : 'Unassigned',
      assigned,
      responsibilities:
        typeof item.responsibilities === 'string'
          ? item.responsibilities.trim().slice(0, 500)
          : fallback.responsibilities,
      customInstructions:
        typeof item.customInstructions === 'string'
          ? item.customInstructions.trim().slice(0, 1200)
          : fallback.customInstructions,
      humourMode: sanitizeHumourMode(item.humourMode),
      updatedAt:
        typeof item.updatedAt === 'string' ? item.updatedAt : fallback.updatedAt,
    });
  }

  return Array.from({ length: TOTAL_AGENTICLE_SLOTS }, (_, index) => bySlot.get(index + 1)!);
}

export function validateWorkspacePayload(payload: unknown): ValidationResult {
  if (!isRecord(payload)) {
    return { ok: false, error: 'Invalid JSON file: root value must be an object.' };
  }

  if (payload.schemaVersion !== 1) {
    return {
      ok: false,
      error: 'Unsupported workspace file: expected "schemaVersion": 1.',
    };
  }

  if (!Array.isArray(payload.projects)) {
    return { ok: false, error: 'Invalid workspace file: missing "projects" array.' };
  }

  if (payload.agenticles !== undefined && !Array.isArray(payload.agenticles)) {
    return { ok: false, error: 'Invalid workspace file: "agenticles" must be an array.' };
  }

  const projects = payload.projects
    .map(sanitizeProject)
    .filter((item): item is CreatorProject => item !== null);

  const contentDrafts = Array.isArray(payload.contentDrafts)
    ? payload.contentDrafts
        .map(sanitizeDraft)
        .filter((item): item is ContentDraft => item !== null)
    : [];

  const planitGuides = Array.isArray(payload.planitGuides)
    ? payload.planitGuides
        .map(sanitizePlanitGuide)
        .filter((item): item is DeploymentGuide => item !== null)
    : [];

  const agenticles = normalizeAgenticles(payload.agenticles);

  const demoModeActive = Boolean(
    payload.demoModeActive ||
      projects.some((p) => p.isDemo) ||
      contentDrafts.some((d) => d.isDemo) ||
      planitGuides.some((g) => g.isDemo),
  );

  return {
    ok: true,
    data: {
      schemaVersion: 1,
      demoModeActive,
      updatedAt:
        typeof payload.updatedAt === 'string' ? payload.updatedAt : new Date().toISOString(),
      projects,
      contentDrafts,
      planitGuides,
      agenticles,
    },
  };
}

export function mergeWorkspaces(current: WorkspaceState, incoming: WorkspaceState): WorkspaceState {
  const mergeById = <T extends { id: string }>(base: T[], extra: T[]): T[] => {
    const map = new Map<string, T>();
    for (const item of base) map.set(item.id, item);
    for (const item of extra) map.set(item.id, item);
    return Array.from(map.values());
  };

  const projects = mergeById(current.projects, incoming.projects);
  const contentDrafts = mergeById(current.contentDrafts, incoming.contentDrafts);
  const planitGuides = mergeById(current.planitGuides, incoming.planitGuides);

  const currentRoster = normalizeAgenticles(current.agenticles);
  const incomingRoster = normalizeAgenticles(incoming.agenticles);
  const mergedRoster = currentRoster.map((cur, idx) => {
    const inc = incomingRoster[idx];
    if (!inc) return cur;
    // Prefer incoming if it was explicitly modified more recently or assigns an unassigned slot
    if (inc.updatedAt > cur.updatedAt || (inc.assigned && !cur.assigned)) {
      return inc;
    }
    return cur;
  });

  return {
    schemaVersion: 1,
    demoModeActive:
      projects.some((p) => p.isDemo) ||
      contentDrafts.some((d) => d.isDemo) ||
      planitGuides.some((g) => g.isDemo),
    updatedAt: new Date().toISOString(),
    projects,
    contentDrafts,
    planitGuides,
    agenticles: mergedRoster,
  };
}
