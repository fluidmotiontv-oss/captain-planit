export type NavSection = 'cockpit' | 'tech' | 'site' | 'dragon9' | 'vault';

export type DomainNodeId = 'tech' | 'site' | 'dragon9';

export type AgentPersona = 'gemini' | 'kimi' | 'superpuff' | 'manual';

export type ContentPlatform = 'YouTube' | 'X' | 'Reels' | 'TikTok' | 'Fediverse';

export type ContentStatus = 'Draft' | 'Ready';

export interface CreatorProject {
  id: string;
  title: string;
  domainNode: DomainNodeId;
  persona: AgentPersona;
  summary: string;
  content: string;
  tags: string[];
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContentDraft {
  id: string;
  title: string;
  targetPlatform: ContentPlatform;
  hook: string;
  body: string;
  status: ContentStatus;
  isDemo?: boolean;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface DeploymentGuide {
  id: string;
  projectName: string;
  targetHost: string;
  domain: string;
  summary: string;
  instructionsMarkdown: string;
  configSnippet: string;
  checklist: ChecklistItem[];
  executed: false;
  disclaimer: string;
  isDemo?: boolean;
  createdAt: string;
}

export type HumourMode = 'funny' | 'ruthlessly_funny' | 'straight';

export interface AgenticleProfile {
  slotNumber: number; // 1..27
  id: string;
  name: string;
  role: string;
  assigned: boolean;
  responsibilities: string;
  customInstructions: string;
  humourMode: HumourMode;
  updatedAt: string;
}

export interface WorkspaceState {
  schemaVersion: 1;
  demoModeActive: boolean;
  updatedAt: string;
  projects: CreatorProject[];
  contentDrafts: ContentDraft[];
  planitGuides: DeploymentGuide[];
  agenticles: AgenticleProfile[];
}

export type LlmProvider = 'gemini' | 'ollama';

export interface OllamaStatus {
  reachable: boolean;
  baseUrl: string;
  defaultModel: string;
  models: string[];
  checkedAt: string;
  error?: string;
}

export interface ServerHealth {
  ok: boolean;
  phase: number;
  model: string;
  sdkMethod: string;
  apiKeyConfigured: boolean;
  ollamaBaseUrl: string;
  ollamaDefaultModel: string;
  serverTime: string;
}

export interface DomainMeta {
  id: DomainNodeId;
  domain: string;
  label: string;
  pillar: string;
  phase1Scope: string;
  deferredScope: string;
}

export const SOVEREIGN_DOMAINS: Record<DomainNodeId, DomainMeta> = {
  tech: {
    id: 'tech',
    domain: 'fluidmotiontv.tech',
    label: 'Spatial & Viral Growth',
    pillar: 'Node 1',
    phase1Scope: 'Local content draft planner, cross-platform brief storage, and preserved FlowTouch 3D + Kombucha Easter egg architectural spec.',
    deferredScope: 'FlowTouch 3D WebGL viewer (with Kombucha Easter egg), Armillary Globe, Infinity Flow canvas, and external social publishing APIs.',
  },
  site: {
    id: 'site',
    domain: 'fluidmotiontv.site',
    label: 'Harmonic Media & Catalog',
    pillar: 'Node 2',
    phase1Scope: 'Harmonic 3/9 pricing catalog architecture, digital publication briefs, and creator media asset workspace.',
    deferredScope: 'Unisounds 432Hz/528Hz Web Audio deck, Symphony Peace to the World stem mixer, and live PayPal checkout wiring.',
  },
  dragon9: {
    id: 'dragon9',
    domain: 'dragon9.online',
    label: 'Federation & CAPTAIN PLANIT',
    pillar: 'Node 3',
    phase1Scope: 'Live server-side gemini-4-hydrogen multi-persona generator (Gemini, Kimi.AI, SuperPuff) and instructional-only CAPTAIN PLANIT deployment guides.',
    deferredScope: 'Live Taupo-Lights atmospheric telemetry, Argon-D9-XHardware sensors, and Te-Puaha-o-Waikato-Boardriders-Club coastal data feed.',
  },
};

export const HARMONIC_PRICING_TIERS = [3, 9, 18, 27, 54, 270, 540, 810, 1800, 2700, 5400] as const;
