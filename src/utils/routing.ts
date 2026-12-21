import { PROJECTS, type RouteId } from '../data/universeData';

export type ResolvedView = RouteId | 'not-found';

export interface ParsedRoute {
  view: ResolvedView;
  projectId: string | null;
  canonicalPath: string;
}

export function normalizePathname(rawPathname: string): string {
  const clean = rawPathname.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

export function parseAppUrl(rawPathname: string): ParsedRoute {
  const pathname = normalizePathname(rawPathname);
  if (pathname === '/' || pathname === '/index.html') {
    return { view: 'home', projectId: null, canonicalPath: '/' };
  }
  if (pathname === '/works') {
    return { view: 'works', projectId: null, canonicalPath: '/works' };
  }
  if (pathname.startsWith('/works/')) {
    const slug = pathname.slice('/works/'.length);
    const match = PROJECTS.find((p) => p.id === slug);
    if (match) {
      return {
        view: 'works',
        projectId: match.id,
        canonicalPath: `/works/${match.id}`,
      };
    }
    return { view: 'not-found', projectId: null, canonicalPath: pathname };
  }
  if (pathname === '/about') {
    return { view: 'about', projectId: null, canonicalPath: '/about' };
  }
  if (pathname === '/contact') {
    return { view: 'contact', projectId: null, canonicalPath: '/contact' };
  }

  return { view: 'not-found', projectId: null, canonicalPath: pathname };
}

export function buildAppPath(view: RouteId, options?: { projectId?: string | null }): string {
  if (view === 'home') return '/';
  if (view === 'works') {
    return options?.projectId ? `/works/${options.projectId}` : '/works';
  }
  return `/${view}`;
}
