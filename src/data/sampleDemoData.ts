import type { ContentDraft, CreatorProject, DeploymentGuide } from '../types/workspace';

export interface DemoChartPoint {
  label: string;
  drafts: number;
  assets: number;
}

export const DEMO_SAMPLE_PROJECTS: CreatorProject[] = [
  {
    id: 'demo-proj-flowtouch-spec',
    title: 'FlowTouch 3D & Kombucha Easter Egg Spec',
    domainNode: 'tech',
    persona: 'superpuff',
    summary: 'Phase 2 spatial scene specification preserving the interactive Armillary Globe and Kombucha fermentation mode.',
    content: [
      'Phase 2 Scene Blueprint (fluidmotiontv.tech)',
      '- Primary subject: Multi-part procedural Armillary Globe surrounded by Infinity Flow harmonic orbit rings.',
      '- Preserved Easter Egg: Discoverable Kombucha trigger inside the collapsible bottom HUD dock morphs the central core into an amber-gold fermented vessel with rising effervescent particles.',
      '- Rendering guard: RoomEnvironment studio reflections + software-WebGL detection.',
    ].join('\n'),
    tags: ['flowtouch-3d', 'kombucha-easter-egg', 'phase-2'],
    isDemo: true,
    createdAt: '2026-12-12T09:15:00.000Z',
    updatedAt: '2026-12-14T16:40:00.000Z',
  },
  {
    id: 'demo-proj-distinguished-thoughts',
    title: 'Distinguished Thoughts — Digital Edition Launch Sheet',
    domainNode: 'site',
    persona: 'kimi',
    summary: 'Editorial publishing brief for Dr. Agonine digital ebook under harmonic 3/9 pricing tiers.',
    content: [
      'Catalog Entry (fluidmotiontv.site)',
      '- Title: Distinguished Thoughts (Author: Dr. Agonine)',
      '- Companion Release: The Fluid Motion of the Future',
      '- Harmonic Pricing Tier: $18 Digital Edition / $54 Collector Bundle',
      '- Checkout Rule: PayPal routing strictly bound to fluidmotion.tv@gmail.com (no raw software code for public sale).',
    ].join('\n'),
    tags: ['ebook', 'harmonic-pricing', 'catalog'],
    isDemo: true,
    createdAt: '2026-12-13T11:30:00.000Z',
    updatedAt: '2026-12-14T18:05:00.000Z',
  },
  {
    id: 'demo-proj-caddy-wireguard',
    title: 'Dragon9 Local-First Reverse Proxy Pattern',
    domainNode: 'dragon9',
    persona: 'gemini',
    summary: 'Zero-tracking Caddy reverse proxy architecture for antiX Linux desktop and Termux mobile nodes.',
    content: [
      'Local Infrastructure Reference (dragon9.online)',
      '- Nodes: dragon9 (desktop server), dragon9top (laptop), Android Termux node.',
      '- Privacy posture: Zero third-party analytics, WireGuard tunnel mesh, Caddy automatic TLS.',
      '- Media archive mount: /media/single_terror_bite/D9_Archives (surf and ocean footage).',
    ].join('\n'),
    tags: ['antix-linux', 'caddy', 'wireguard'],
    isDemo: true,
    createdAt: '2026-12-14T08:00:00.000Z',
    updatedAt: '2026-12-15T10:20:00.000Z',
  },
];

export const DEMO_SAMPLE_DRAFTS: ContentDraft[] = [
  {
    id: 'demo-draft-creators-manifesto',
    title: 'Creating Creators — Launch Thread',
    targetPlatform: 'X',
    hook: 'Digital media belongs to independent builders who own their stack, their audience, and their signal.',
    body: 'Introducing the Phase 1 Dragon9 Federation workspace: local-first project storage, server-side Gemini drafting, and zero third-party tracking across fluidmotiontv.tech, fluidmotiontv.site, and dragon9.online.',
    status: 'Ready',
    isDemo: true,
    createdAt: '2026-12-14T14:00:00.000Z',
  },
  {
    id: 'demo-draft-harmonic-preview',
    title: 'Behind the 432Hz / 528Hz Studio Roadmap',
    targetPlatform: 'YouTube',
    hook: 'Why we are designing a modular harmonic deck before connecting a single ad tracker.',
    body: 'Walkthrough of our phased architecture: Phase 1 establishes the local-first Cockpit and JSON Vault before Phase 2 introduces FlowTouch 3D and Unisounds synthesis.',
    status: 'Draft',
    isDemo: true,
    createdAt: '2026-12-15T07:30:00.000Z',
  },
];

export const DEMO_SAMPLE_PLANIT_GUIDES: DeploymentGuide[] = [
  {
    id: 'demo-planit-dragon9-portal',
    projectName: 'Dragon9 Phase 1 Portal',
    targetHost: 'dragon9 (antiX Linux / runit)',
    domain: 'dragon9.online',
    summary: 'Sample manual deployment runbook for running the Node/Express portal behind Caddy on antiX Linux.',
    instructionsMarkdown: [
      '1. Pull the verified Phase 1 repository onto the dragon9 host.',
      '2. Run `npm install` and `npm run build` in the application directory.',
      '3. Export `GEMINI_API_KEY` in your private runit envdir (never commit secrets).',
      '4. Place the Caddyfile block below into `/etc/caddy/Caddyfile` and run `caddy reload`.',
      '5. Start the runit service manually and confirm `GET /api/health` responds on port 3000.',
    ].join('\n'),
    configSnippet: [
      'dragon9.online {',
      '  reverse_proxy 127.0.0.1:3000',
      '  encode zstd gzip',
      '}',
    ].join('\n'),
    checklist: [
      { id: 'dc-1', label: 'Confirm GEMINI_API_KEY exists only in server environment', checked: false },
      { id: 'dc-2', label: 'Verify `npm run build` completes with zero TypeScript errors', checked: false },
      { id: 'dc-3', label: 'Validate Caddyfile syntax with `caddy validate`', checked: false },
      { id: 'dc-4', label: 'Confirm WireGuard peer routing between dragon9 and dragon9top', checked: false },
    ],
    executed: false,
    disclaimer:
      'Sample Demo Guide — Instructions only. CAPTAIN PLANIT does not execute commands or claim deployment succeeded.',
    isDemo: true,
    createdAt: '2026-12-15T09:00:00.000Z',
  },
];

export const DEMO_SAMPLE_ACTIVITY: DemoChartPoint[] = [
  { label: 'Mon', drafts: 2, assets: 1 },
  { label: 'Tue', drafts: 4, assets: 2 },
  { label: 'Wed', drafts: 3, assets: 3 },
  { label: 'Thu', drafts: 5, assets: 2 },
  { label: 'Fri', drafts: 6, assets: 4 },
  { label: 'Sat', drafts: 4, assets: 3 },
  { label: 'Sun', drafts: 7, assets: 5 },
];
