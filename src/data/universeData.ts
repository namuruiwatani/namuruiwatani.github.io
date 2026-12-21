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

