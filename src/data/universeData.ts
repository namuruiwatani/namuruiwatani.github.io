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

export const PROJECTS: ProjectEntry[] = [];
