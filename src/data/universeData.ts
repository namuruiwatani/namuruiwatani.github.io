import { PALETTE } from '../styles/palette';

export type RouteId = 'home' | 'works' | 'about' | 'contact';

export interface KanjiMotif {
  id: 'na' | 'mu' | 'ru' | 'iwa' | 'tani';
  kanji: string;
  romaji: string;
  title: string;
  theme: string;
  interpretation: string;
  engineeringParallel: string;
  accentOpacity: number;
  geometryMode: 'organic' | 'dream' | 'liquid' | 'monolith' | 'void';
}

export interface ProjectEntry {
  id: string;
  index: string;
  title: string;
  japaneseSubtitle: string;
  classification: 'VERIFIED REPOSITORY' | 'CONCEPTUAL PROJECT';
  badgeLabel: string;
  year: string;
  category: string;
  summary: string;
  narrative: string;
  architecture: string[];
  stack: string[];
  repoUrl?: string;
  liveUrl?: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  kanjiAnchor: string;
  visualPalette: {
    primary: string;
    accent: string;
  };
}

export interface CommercialWorkItem {
  id: string;
  index: string;
  title: string;
  role: string;
  summary: string;
  scope: string[];
}

export const IDENTITY = {
  fullName: 'NAMURU IWATANI',
  givenName: 'NAMURU',
  surname: 'IWATANI',
  roleTitle: 'Software Developer',
  githubHandle: 'namuruiwatani',
  githubUrl: 'https://github.com/namuruiwatani',
  blogUrl: 'https://namuruiwatani.github.io/namu',
  email: 'dev.namuru@proton.me',
  locationNote: 'Remote · Full-Stack Development',
};

export const FIVE_CHARACTERS: KanjiMotif[] = [
  {
    id: 'na',
    kanji: '奈',
    romaji: 'NA',
    title: 'Full-Stack Web Applications',
    theme: 'Application architecture, state, and user flows',
    interpretation:
      'I build complete web applications—connecting database queries and server handlers to responsive client views.',
    engineeringParallel: 'TypeScript, Next.js App Router, React, REST and GraphQL APIs.',
    accentOpacity: 0.9,
    geometryMode: 'organic',
  },
  {
    id: 'mu',
    kanji: '夢',
    romaji: 'MU',
    title: 'Backend Logic & Data Processing',
    theme: 'APIs, parsers, and predictable state',
    interpretation:
      'I turn irregular external feeds and business rules into structured server workflows and inspectable data pipelines.',
    engineeringParallel: 'Server routes, data parsers, rate-limited worker batches, Upstash Redis.',
    accentOpacity: 0.78,
    geometryMode: 'dream',
  },
  {
    id: 'ru',
    kanji: '瑠',
    romaji: 'RU',
    title: 'Frontend Interfaces & Browser Graphics',
    theme: 'Responsive UI, Canvas 2D, and WebGL',
    interpretation:
      'Alongside product UI work, I build interactive canvas tools, typographic layout studies, and compact WebGL shaders.',
    engineeringParallel: 'Tailwind CSS, Canvas 2D, WebGL shaders, GSAP, accessible dialogs.',
    accentOpacity: 1.0,
    geometryMode: 'liquid',
  },
  {
    id: 'iwa',
    kanji: '岩',
    romaji: 'IWA',
    title: 'Code Clarity & Maintainability',
    theme: 'Readable codebases and strict types',
    interpretation:
      'I favor direct, debuggable code over clever abstractions so teammates can trace behavior quickly later.',
    engineeringParallel: 'Strict TypeScript, clear module boundaries, rule-based heuristics.',
    accentOpacity: 0.85,
    geometryMode: 'monolith',
  },
  {
    id: 'tani',
    kanji: '谷',
    romaji: 'TANI',
    title: 'Static Publishing & Technical SEO',
    theme: 'Fast content sites, markup, and metadata',
    interpretation:
      'I pay attention to how pages read, load, and get indexed—from semantic HTML and RSS feeds to Open Graph and JSON-LD.',
    engineeringParallel: 'Astro, Markdown/Rehype pipelines, semantic HTML, canonical metadata.',
    accentOpacity: 0.72,
    geometryMode: 'void',
  },
];

export const COMMERCIAL_EXPERIENCE = {
  company: 'Apex Media Masters LLC',
  period: '2025 · Approx. 7 months · Remote',
  role: 'Full-Stack Software Developer',
  summary:
    'Contributed to collaborative full-stack development across multiple client projects, working on frontend implementation, backend functionality, third-party integrations, and data processing within a remote development team.',
  projects: [
    {
      id: 'it-agency-site',
      index: '01',
      title: 'Lumex Agency — Digital Agency Website',
      role: 'Frontend Developer',
      summary:
        'Collaborated with designers and developers on the development and ongoing improvement of a digital agency website. Contributed to frontend implementation based on design specifications, assisted with backend tasks, integrated Odoo CRM functionality, and configured internal automation tools.',
      scope: [
        'Collaborative Frontend Development',
        'Backend Tasks & Odoo CRM Integration',
        'Internal Tools & Workflow Configuration',
      ],
    },
    {
      id: 'ticketing-platform',
      index: '02',
      title: 'Gray Area — House Music & Event Platform',
      role: 'Full-Stack Developer',
      summary:
        'Worked as part of a development team contributing to full-stack features for a house music and event ticketing platform. Focused on event-data parser logic, helping ingest, process, and normalize listings from different sources for integration into core ticketing workflows.',
      scope: [
        'Collaborative Full-Stack Development',
        'Event Data Parsing & Normalization',
        'Ticketing Workflow Integration',
      ],
    },
  ] as CommercialWorkItem[],
};

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'yuni',
    index: '01',
    title: 'YUNI',
    japaneseSubtitle: 'オンチェーン解析',
    classification: 'VERIFIED REPOSITORY',
    badgeLabel: 'Personal Repository',
    year: '2026',
    category: 'Web Application · On-Chain Analytics',
    summary:
      'On-chain analytics dashboard for inspecting recent token buyers and wallet holding behavior across Ethereum, Base, Arbitrum, and BNB Smart Chain.',
    narrative:
      'I built YUNI to make short-term wallet behavior transparent using explainable FIFO rules instead of opaque scoring. Queries pair indexed Bitquery DEXTrades swap events per token across a 90-day lookback (up to 1,000 trades) and fall back—clearly labeled—to Etherscan V2 ERC-20 transfer history when no DEX swaps are returned. Flags classify completed matches into Red (under 3h, or under 24h with loss below -20%), Green (every match over 3d with positive P&L), Yellow, or Unknown, with a separate Low activity marker below 5 matches. Results are not predictions or investment advice.',
    architecture: [
      'Bitquery GraphQL discovery (1h, 6h, 24h default, 7d) with 500-row paging, 10,000-row scan cap, 60-wallet ceiling, and 5-worker FIFO concurrency.',
      'Etherscan V2 tokentx fallback with 2x rate-limit retries and 10s provider timeouts, labeled distinctly from confirmed DEX trades.',
      'Upstash Redis shared caching using a 5-minute fresh TTL plus 5-minute stale-while-revalidate grace via Next.js after() (X-Cache: HIT|MISS|STALE).',
      'Operational routes (/api/health, Pino JSON logs, bearer-protected admin coverage and cache invalidation), CSV/JSON export, and localStorage watchlist.',
    ],
    stack: [
      'TypeScript',
      'Next.js 16',
      'React 19',
      'Tailwind CSS',
      'Recharts',
      'Bitquery GraphQL',
      'Etherscan V2',
      'Upstash Redis',
      'Pino',
      'Vitest',
    ],
    repoUrl: 'https://github.com/namuruiwatani/yuni',
    image: import.meta.env.BASE_URL + 'assets/results-placeholder_955d79a7.png',
    imageWidth: 2544,
    imageHeight: 1424,
    imageAlt:
      'YUNI dark-themed on-chain wallet analytics interface displaying a token/wallet search input, Red wallet assessment card, and recent ERC-20 transfers table',
    kanjiAnchor: '岩',
    visualPalette: {
      primary: PALETTE.dark.graphite,
      accent: PALETTE.dark.accent,
    },
  },
  {
    id: 'amane',
    index: '02',
    title: 'AMANE',
    japaneseSubtitle: '雨音',
    classification: 'VERIFIED REPOSITORY',
    badgeLabel: 'Personal Repository',
    year: '2026',
    category: 'WebGL Audio Experience · Interactive UI',
    summary:
      'Interactive WebGL audio space and editorial music player responding to pointer velocity, scroll depth, simulated water ripples, and audio playback energy.',
    narrative:
      'AMANE (雨音) pairs layered illustration plates and serif typography with a real-time Three.js surface. A 112×64 2D wave-equation solver drives refraction and ambient raindrops across the scene, while a multi-frame character cutout breathes, sways, and blinks through a custom GLSL shader. Track manifests stream from Cloudflare R2 with strict origin validation into a minimal floating player with a live waveform canvas and slide-over library drawer.',
    architecture: [
      '2D wave-equation solver (112×64 grid) packed into a THREE.DataTexture for real-time refraction, specular highlights, and session-persisted Ripple/Still toggle.',
      'Procedural fBM mist and ink-vein paper shader blended with layered artwork plates, prefers-reduced-motion handling, and automatic DOM fallback without WebGL.',
      'Multi-frame character cutout (open, half, closed) with alpha mask and GLSL breathing, pointer/audio-reactive sway, face ripple protection, and random blink timing.',
      'Canvas 2D rain, motes, and drifting petals paired with GSAP stage choreography, Cloudflare R2 manifest caching, live waveform seek bar, and library drawer.',
    ],
    stack: [
      'TypeScript',
      'React 19',
      'Three.js',
      'GLSL',
      'Canvas 2D',
      'GSAP',
      'Tailwind CSS v4',
      'Vite',
      'Express',
      'Cloudflare R2',
    ],
    repoUrl: 'https://github.com/namuruiwatani/amane',
    liveUrl: 'https://namuruiwatani.github.io/amane/',
    image: import.meta.env.BASE_URL + 'assets/amane__2__658990e4.png',
    imageWidth: 2366,
    imageHeight: 1424,
    imageAlt:
      'AMANE pale porcelain WebGL music experience showing serif display typography, illustrated character over floating stone shards, botanical line art, Ripple toggle, and floating audio player bar',
    kanjiAnchor: '音',
    visualPalette: {
      primary: PALETTE.dark.ink,
      accent: PALETTE.dark.text,
    },
  },
];
