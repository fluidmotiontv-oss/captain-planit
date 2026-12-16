import type {
  DomainNodeId,
  HumourMode,
  LlmProvider,
  OllamaStatus,
  ServerHealth,
} from '../types/workspace';

export interface AgenticlePromptContext {
  slotNumber: number;
  name: string;
  role: string;
  responsibilities: string;
  customInstructions: string;
  humourMode: HumourMode;
}

export interface FederationGenerateRequest {
  prompt: string;
  persona: 'gemini' | 'kimi' | 'superpuff';
  domainNode: DomainNodeId;
  language: string;
  humourMode?: HumourMode;
  agenticle?: AgenticlePromptContext | null;
  provider?: LlmProvider;
  ollamaModel?: string;
}

export interface FederationGenerateResponse {
  output: string;
  provider: LlmProvider;
  model: string;
  persona: 'gemini' | 'kimi' | 'superpuff';
  domainNode: DomainNodeId;
  agenticleName?: string | null;
  humourMode: HumourMode;
  generatedAt: string;
}

export interface PlanitGenerateRequest {
  projectName: string;
  targetHost: string;
  domain: string;
  stackNotes: string;
  provider?: LlmProvider;
  ollamaModel?: string;
}

export interface PlanitGenerateResponse {
  projectName: string;
  targetHost: string;
  domain: string;
  summary: string;
  instructionsMarkdown: string;
  configSnippet: string;
  checklist: string[];
  executed: false;
  disclaimer: string;
  provider: LlmProvider;
  model: string;
  generatedAt: string;
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const msg =
      typeof data.error === 'string'
        ? data.error
        : `Server returned status ${res.status}.`;
    throw new Error(msg);
  }
  return data as T;
}

export async function fetchServerHealth(): Promise<ServerHealth> {
  const res = await fetch('/api/health', { method: 'GET' });
  return parseJsonResponse<ServerHealth>(res);
}

export async function fetchOllamaStatus(): Promise<OllamaStatus> {
  const res = await fetch('/api/ollama/status', { method: 'GET' });
  return parseJsonResponse<OllamaStatus>(res);
}

export async function requestFederationGenerate(
  payload: FederationGenerateRequest,
): Promise<FederationGenerateResponse> {
  const res = await fetch('/api/federation/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<FederationGenerateResponse>(res);
}

export async function requestPlanitInstructions(
  payload: PlanitGenerateRequest,
): Promise<PlanitGenerateResponse> {
  const res = await fetch('/api/federation/planit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<PlanitGenerateResponse>(res);
}
