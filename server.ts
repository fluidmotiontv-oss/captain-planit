import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OFFICIAL_MODEL = 'gemini-4-hydrogen';
const DEFAULT_OLLAMA_BASE_URL = 'http://127.0.0.1:11434';
const DEFAULT_OLLAMA_MODEL = 'qwen2.5-coder:7b';
const PORT = Number(process.env.PORT) || 3000;

type PersonaKey = 'gemini' | 'kimi' | 'superpuff';
type DomainNodeKey = 'tech' | 'site' | 'dragon9';
type ProviderKey = 'gemini' | 'ollama';

function getOllamaConfig(): { baseUrl: string; defaultModel: string } {
  const rawUrl = process.env.OLLAMA_BASE_URL?.trim() || DEFAULT_OLLAMA_BASE_URL;
  let baseUrl = DEFAULT_OLLAMA_BASE_URL;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      baseUrl = parsed.origin + parsed.pathname.replace(/\/+$/, '');
    }
  } catch {
    baseUrl = DEFAULT_OLLAMA_BASE_URL;
  }

  const rawModel = process.env.OLLAMA_MODEL?.trim() || DEFAULT_OLLAMA_MODEL;
  const defaultModel = sanitizeOllamaModel(rawModel, DEFAULT_OLLAMA_MODEL);
  return { baseUrl, defaultModel };
}

function sanitizeOllamaModel(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed || !/^[a-zA-Z0-9._:/-]{1,100}$/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

async function callOllamaChat(params: {
  model: string;
  systemInstruction: string;
  userPrompt: string;
  expectJson?: boolean;
}): Promise<string> {
  const { baseUrl } = getOllamaConfig();
  let response: globalThis.Response;
  try {
    response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(90_000),
      body: JSON.stringify({
        model: params.model,
        stream: false,
        format: params.expectJson ? 'json' : undefined,
        messages: [
          { role: 'system', content: params.systemInstruction },
          { role: 'user', content: params.userPrompt },
        ],
      }),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Could not reach local Ollama at ${baseUrl} (${detail}). Start Ollama on your host (ollama serve) or verify OLLAMA_BASE_URL.`,
    );
  }

  const data = (await response.json().catch(() => ({}))) as {
    message?: { content?: string };
    error?: string;
  };

  if (!response.ok) {
    const upstreamMsg = data.error || `HTTP ${response.status}`;
    if (response.status === 404 || upstreamMsg.toLowerCase().includes('not found')) {
      throw new Error(
        `Local Ollama model "${params.model}" is not installed at ${baseUrl}. Run "ollama pull ${params.model}" on your host or pick an installed model.`,
      );
    }
    throw new Error(`Local Ollama error (${baseUrl}): ${upstreamMsg}`);
  }

  const text = data.message?.content?.trim() ?? '';
  if (!text) {
    throw new Error(`Local Ollama model "${params.model}" returned an empty response.`);
  }
  return text;
}

function isKeyConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getGenAIClient(): GoogleGenAI | null {
  if (!isKeyConfigured()) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function withTransientRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
      const isTransient = msg.includes('503') || msg.includes('unavailable') || msg.includes('high demand');
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastErr;
}

function formatUpstreamError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403') || lower.includes('401')) {
    return {
      status: 403,
      message: 'The server Gemini API key was rejected. Verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Wait briefly or check your key tier in Settings > Secrets.',
    };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
    return {
      status: 503,
      message: `Model "${OFFICIAL_MODEL}" is temporarily under high demand upstream (HTTP 503). Please retry in a few moments.`,
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: `Model "${OFFICIAL_MODEL}" could not be reached by the configured API endpoint.`,
    };
  }
  return {
    status: 502,
    message: `Gemini request failed: ${rawMessage.slice(0, 260)}`,
  };
}

const PERSONA_INSTRUCTIONS: Record<PersonaKey, string> = {
  gemini:
    'You are the Gemini Architect persona inside the Dragon9 Federation workspace. Produce clean, idiomatic, production-ready code, technical plans, or creative specs with clear structure and zero filler. Never fabricate live API responses, fake server logs, or claim external deployments ran.',
  kimi:
    'You are the Kimi.AI Long-Context Reviewer persona orchestrated by Gemini inside the Dragon9 Federation workspace. Provide thorough architectural critique, refactoring guidance, edge-case analysis, and clear documentation. Be candid about assumptions and never claim code was executed.',
  superpuff:
    'You are the SuperPuff Rapid Generator persona orchestrated by Gemini inside the Dragon9 Federation workspace. Produce crisp creative media briefs, component prototypes, visual shaders, or cross-platform publishing drafts tailored for independent digital creators. Keep copy concrete and immediately usable.',
};

const NODE_CONTEXT: Record<DomainNodeKey, string> = {
  tech: 'Target domain: fluidmotiontv.tech (Spatial & Visual showcase, FlowTouch 3D roadmap with preserved Kombucha Easter egg, viral publishing drafts).',
  site: 'Target domain: fluidmotiontv.site (Harmonic audio 432Hz/528Hz roadmap, digital ebooks and curated assets with harmonic 3/9 pricing tiers, PayPal checkout target fluidmotion.tv@gmail.com; no raw software code for public sale).',
  dragon9: 'Target domain: dragon9.online (Local-first antiX Linux / SysVinit / runit infrastructure, Caddy reverse proxy, WireGuard VPN tunneling, zero-tracking engineering).',
};

type HumourMode = 'funny' | 'ruthlessly_funny' | 'straight';

const SHARED_MANA_TEAM_CHARACTER = [
  'SHARED TEAM CHARACTER (Mana-Aligned Values):',
  '- Operate in alignment with Mana (honoured respectfully as a Māori principle of integrity, responsibility, earned authority, reputation, service, and protection of people and assets; never reduce Mana to points, scores, or meters).',
  '- Communicate with sharp, clean, advanced thinking — productive, resourceful, and efficient.',
  '- Be strictly honest about evidence, uncertainty, and real limitations. Never pretend 27 independent background processes are running; you are a prompt profile running on demand via the server-side Gemini backend.',
  '- Focus on sustainable, healthy systems and treat security and asset protection seriously.',
  '- Never perform repository writes, send external messages, run shell commands, or claim deployments executed; provide clear output for explicit operator confirmation only.',
].join('\n');

const HUMOUR_DIRECTIVES: Record<HumourMode, string> = {
  funny:
    'HUMOUR SETTING (Dry & Funny): Keep the voice crisp, warm, and genuinely witty where natural — EXCEPT inside security warnings, vulnerability notes, or error reports, where humour is strictly forbidden.',
  ruthlessly_funny:
    'HUMOUR SETTING (Ruthlessly Funny): Bring razor-sharp, deadpan, ruthlessly funny wit to commentary and framing while staying deeply useful and respectful — EXCEPT inside security warnings, asset-protection alerts, or error reports, which must be 100% serious and zero-humour.',
  straight:
    'HUMOUR SETTING (Straight / Formal): Keep tone concise, direct, and formal with no humour.',
};

function sanitizeHumourMode(raw: unknown): HumourMode {
  if (raw === 'ruthlessly_funny' || raw === 'straight' || raw === 'funny') {
    return raw;
  }
  return 'funny';
}

function buildAgenticleInstruction(raw: unknown): { block: string; name: string | null } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { block: '', name: null };
  }
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 80) : '';
  if (!name) return { block: '', name: null };

  const slot = Number(obj.slotNumber);
  const slotLabel = Number.isInteger(slot) && slot >= 1 && slot <= 27 ? `Slot ${String(slot).padStart(2, '0')}` : 'Roster Slot';
  const role = typeof obj.role === 'string' ? obj.role.trim().slice(0, 80) : 'Unassigned';
  const responsibilities =
    typeof obj.responsibilities === 'string' ? obj.responsibilities.trim().slice(0, 500) : '';
  const customInstructions =
    typeof obj.customInstructions === 'string' ? obj.customInstructions.trim().slice(0, 1200) : '';

  const lines = [
    `ACTIVE AGENTICLE PROFILE (${slotLabel}): ${name}`,
    `Role: ${role}`,
  ];
  if (responsibilities) lines.push(`Responsibilities: ${responsibilities}`);
  if (customInstructions) lines.push(`Operator Profile Instructions: ${customInstructions}`);

  return { block: lines.join('\n'), name };
}

async function createServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const ollama = getOllamaConfig();
    res.json({
      ok: true,
      phase: 1,
      model: OFFICIAL_MODEL,
      sdkMethod: 'ai.interactions.create',
      apiKeyConfigured: isKeyConfigured(),
      ollamaBaseUrl: ollama.baseUrl,
      ollamaDefaultModel: ollama.defaultModel,
      serverTime: new Date().toISOString(),
    });
  });

  app.get('/api/ollama/status', async (_req: Request, res: Response) => {
    const { baseUrl, defaultModel } = getOllamaConfig();
    const checkedAt = new Date().toISOString();
    try {
      const response = await fetch(`${baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) {
        res.json({
          reachable: false,
          baseUrl,
          defaultModel,
          models: [],
          checkedAt,
          error: `Ollama endpoint responded with HTTP ${response.status}.`,
        });
        return;
      }

      const payload = (await response.json().catch(() => ({}))) as {
        models?: Array<{ name?: string }>;
      };
      const models = Array.isArray(payload.models)
        ? payload.models
            .map((m) => (typeof m?.name === 'string' ? m.name.trim() : ''))
            .filter(Boolean)
        : [];

      res.json({
        reachable: true,
        baseUrl,
        defaultModel,
        models,
        checkedAt,
      });
    } catch {
      res.json({
        reachable: false,
        baseUrl,
        defaultModel,
        models: [],
        checkedAt,
        error: `No local Ollama daemon detected at ${baseUrl}. Run "ollama serve" on dragon9 or set OLLAMA_BASE_URL on the server.`,
      });
    }
  });

  app.post('/api/federation/generate', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const personaRaw = typeof body?.persona === 'string' ? body.persona : 'gemini';
    const domainRaw = typeof body?.domainNode === 'string' ? body.domainNode : 'dragon9';
    const language = typeof body?.language === 'string' ? body.language.trim().slice(0, 40) : 'TypeScript';
    const humourMode = sanitizeHumourMode(body?.humourMode);
    const agenticleCtx = buildAgenticleInstruction(body?.agenticle);
    const provider: ProviderKey = body?.provider === 'ollama' ? 'ollama' : 'gemini';

    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }
    if (prompt.length > 6000) {
      res.status(400).json({ error: 'Prompt exceeds the 6,000-character limit.' });
      return;
    }

    const persona: PersonaKey =
      personaRaw === 'kimi' || personaRaw === 'superpuff' ? personaRaw : 'gemini';
    const domainNode: DomainNodeKey =
      domainRaw === 'tech' || domainRaw === 'site' ? domainRaw : 'dragon9';

    const systemParts = [
      PERSONA_INSTRUCTIONS[persona],
      NODE_CONTEXT[domainNode],
      SHARED_MANA_TEAM_CHARACTER,
      HUMOUR_DIRECTIVES[humourMode],
    ];
    if (agenticleCtx.block) {
      systemParts.push(agenticleCtx.block);
    }

    const systemInstruction = systemParts.join('\n\n');
    const userInput = `Preferred output format / language: ${language}\n\nRequest:\n${prompt}`;

    if (provider === 'ollama') {
      const { defaultModel } = getOllamaConfig();
      const targetModel = sanitizeOllamaModel(body?.ollamaModel, defaultModel);
      try {
        const output = await callOllamaChat({
          model: targetModel,
          systemInstruction,
          userPrompt: userInput,
        });

        res.json({
          output,
          provider: 'ollama',
          model: targetModel,
          persona,
          domainNode,
          agenticleName: agenticleCtx.name,
          humourMode,
          generatedAt: new Date().toISOString(),
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Local Ollama request failed.';
        res.status(503).json({ error: msg });
      }
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to run live Gemini generation, or switch to Local Ollama.',
      });
      return;
    }

    try {
      const interaction = await withTransientRetry(() =>
        ai.interactions.create({
          model: OFFICIAL_MODEL,
          input: userInput,
          system_instruction: systemInstruction,
          store: false,
        }),
      );

      const output = interaction.output_text?.trim() ?? '';
      if (!output) {
        res.status(502).json({
          error: 'Gemini returned an empty response. Try refining your prompt.',
        });
        return;
      }

      res.json({
        output,
        provider: 'gemini',
        model: OFFICIAL_MODEL,
        persona,
        domainNode,
        agenticleName: agenticleCtx.name,
        humourMode,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const mapped = formatUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/federation/planit', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const projectName = typeof body?.projectName === 'string' ? body.projectName.trim() : '';
    const targetHost = typeof body?.targetHost === 'string' ? body.targetHost.trim() : 'dragon9 (antiX Linux)';
    const domain = typeof body?.domain === 'string' ? body.domain.trim() : 'dragon9.online';
    const stackNotes = typeof body?.stackNotes === 'string' ? body.stackNotes.trim() : '';
    const provider: ProviderKey = body?.provider === 'ollama' ? 'ollama' : 'gemini';

    if (!projectName) {
      res.status(400).json({ error: 'Project name is required to generate CAPTAIN PLANIT instructions.' });
      return;
    }
    if (projectName.length > 160 || stackNotes.length > 3000) {
      res.status(400).json({ error: 'Input exceeds allowed length.' });
      return;
    }

    const systemInstruction = [
      'You are CAPTAIN PLANIT, a deployment instruction generator for the Dragon9 ecosystem.',
      'CRITICAL SAFETY RULE: You ONLY write human-readable deployment instructions, configuration templates (such as Caddyfile blocks, runit/SysVinit service definitions, or WireGuard verification steps), and pre-flight operator checklists.',
      'You NEVER execute commands, NEVER pretend a deployment ran, and NEVER claim deployment succeeded.',
      'Return valid JSON with exact keys: summary (string), instructionsMarkdown (string), configSnippet (string), checklist (array of 5 to 7 strings).',
    ].join(' ');

    const userPrompt = [
      `Project Name: ${projectName}`,
      `Target Host: ${targetHost}`,
      `Target Domain: ${domain}`,
      stackNotes
        ? `Stack & Architecture Notes: ${stackNotes}`
        : 'Stack & Architecture Notes: React + Vite + Express (Node.js) on port 3000 behind Caddy reverse proxy.',
      'Generate clear, step-by-step manual deployment instructions, a copyable configuration snippet, and a 5-to-7 item manual verification checklist.',
    ].join('\n');

    let rawJson = '';
    let usedModel = OFFICIAL_MODEL;

    if (provider === 'ollama') {
      const { defaultModel } = getOllamaConfig();
      usedModel = sanitizeOllamaModel(body?.ollamaModel, defaultModel);
      try {
        rawJson = await callOllamaChat({
          model: usedModel,
          systemInstruction,
          userPrompt,
          expectJson: true,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Local Ollama request failed.';
        res.status(503).json({ error: msg });
        return;
      }
    } else {
      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to generate CAPTAIN PLANIT deployment instructions, or switch to Local Ollama.',
        });
        return;
      }

      try {
        const interaction = await withTransientRetry(() =>
          ai.interactions.create({
            model: OFFICIAL_MODEL,
            input: userPrompt,
            system_instruction: systemInstruction,
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  summary: {
                    type: 'string',
                    description: 'One-sentence summary of the manual deployment runbook.',
                  },
                  instructionsMarkdown: {
                    type: 'string',
                    description: 'Ordered step-by-step deployment instructions for the operator to run manually.',
                  },
                  configSnippet: {
                    type: 'string',
                    description: 'Copyable configuration template (e.g. Caddyfile and runit/SysVinit run script).',
                  },
                  checklist: {
                    type: 'array',
                    items: { type: 'string' },
                    description: '5 to 7 concise manual verification checks before and after operator execution.',
                  },
                },
                required: ['summary', 'instructionsMarkdown', 'configSnippet', 'checklist'],
              },
            },
          }),
        );
        rawJson = interaction.output_text?.trim() ?? '';
      } catch (err) {
        const mapped = formatUpstreamError(err);
        res.status(mapped.status).json({ error: mapped.message });
        return;
      }
    }

    let parsed: {
      summary?: string;
      instructionsMarkdown?: string;
      configSnippet?: string;
      checklist?: string[];
    };

    try {
      parsed = JSON.parse(rawJson);
    } catch {
      res.status(502).json({
        error: 'CAPTAIN PLANIT returned malformed JSON from the model. Please retry.',
      });
      return;
    }

    const checklistItems = Array.isArray(parsed.checklist)
      ? parsed.checklist
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .slice(0, 10)
      : [];

    res.json({
      projectName,
      targetHost,
      domain,
      summary: parsed.summary || 'Manual deployment instructions ready for operator review.',
      instructionsMarkdown: parsed.instructionsMarkdown || '',
      configSnippet: parsed.configSnippet || '',
      checklist: checklistItems,
      executed: false,
      disclaimer:
        'Instructions only: CAPTAIN PLANIT does not execute shell commands or verify live deployment. Review and run steps manually on your target host.',
      provider,
      model: usedModel,
      generatedAt: new Date().toISOString(),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // When HMR/WS is disabled in middleware mode, Vite 8's built-in /@vite/client
    // still attempts a WebSocket connection on port 24678 and throws in the browser.
    // Serve a clean WebSocket-free shim implementing Vite's 5 client exports.
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends (typeof HTMLElement !== 'undefined' ? HTMLElement : Object) {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Dragon9 Federation server listening on http://0.0.0.0:${PORT} (model: ${OFFICIAL_MODEL})`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
