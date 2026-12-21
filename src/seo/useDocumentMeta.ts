import { useEffect } from 'react';
import { IDENTITY, PROJECTS } from '../data/universeData';
import type { ResolvedView } from '../utils/routing';

export interface MetaDescriptor {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
  ogType: 'website' | 'article';
  jsonLd: Record<string, unknown>;
}

function getBasePersonSchema(origin: string) {
  return {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: 'Namuru Iwatani',
    alternateName: '岩谷 奈夢瑠',
    url: origin,
    email: IDENTITY.email,
    sameAs: [IDENTITY.githubUrl, IDENTITY.blogUrl],
    jobTitle: 'Software Developer',
  };
}

function clampDescription(text: string, max = 158): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

export function buildMetaDescriptor(
  view: ResolvedView,
  projectId: string | null,
  origin: string,
  currentPath: string,
): MetaDescriptor {
  const person = getBasePersonSchema(origin);

  if (projectId) {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (project) {
      const workSchema =
        project.classification === 'VERIFIED REPOSITORY' && project.repoUrl
          ? {
              '@type': 'SoftwareSourceCode',
              name: project.title,
              description: project.summary,
              codeRepository: project.repoUrl,
              url: `${origin}/works/${project.id}`,
              programmingLanguage: project.stack,
              author: { '@id': `${origin}/#person` },
            }
          : {
              '@type': 'CreativeWork',
              name: project.title,
              description: project.summary,
              url: `${origin}/works/${project.id}`,
              creator: { '@id': `${origin}/#person` },
            };

      return {
        title: `${project.title} — Works | Namuru Iwatani`,
        description: clampDescription(project.summary),
        canonicalPath: `/works/${project.id}`,
        robots: 'index, follow',
        ogType: 'article',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [person, workSchema],
        },
      };
    }
  }

  switch (view) {
    case 'works':
      return {
        title: 'Selected Works | Namuru Iwatani',
        description:
          'Personal repositories YUNI and AMANE, plus 2025 full-stack client work at Apex Media Masters LLC by Namuru Iwatani.',
        canonicalPath: '/works',
        robots: 'index, follow',
        ogType: 'website',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            person,
            {
              '@type': 'CollectionPage',
              name: 'Selected Works — Namuru Iwatani',
              url: `${origin}/works`,
              about: { '@id': `${origin}/#person` },
            },
          ],
        },
      };

    case 'about':
      return {
        title: 'About | Namuru Iwatani — Software Developer',
        description:
          'Engineering background, remote full-stack experience at Apex Media Masters LLC, and technical focus areas of Namuru Iwatani.',
        canonicalPath: '/about',
        robots: 'index, follow',
        ogType: 'website',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            person,
            {
              '@type': 'ProfilePage',
              name: 'About — Namuru Iwatani',
              url: `${origin}/about`,
              mainEntity: { '@id': `${origin}/#person` },
            },
          ],
        },
      };

    case 'contact':
      return {
        title: 'Contact | Namuru Iwatani — Software Developer',
        description:
          'Email, GitHub, and personal site links for full-stack, backend, and frontend software developer Namuru Iwatani.',
        canonicalPath: '/contact',
        robots: 'index, follow',
        ogType: 'website',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            person,
            {
              '@type': 'ContactPage',
              name: 'Contact — Namuru Iwatani',
              url: `${origin}/contact`,
            },
          ],
        },
      };

    case 'not-found':
      return {
        title: '404 Page Not Found | Namuru Iwatani',
        description: 'No page or project matches this URL on Namuru Iwatani’s portfolio.',
        canonicalPath: currentPath,
        robots: 'noindex, follow',
        ogType: 'website',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [person],
        },
      };

    case 'home':
    default:
      return {
        title: 'Namuru Iwatani — Software Developer',
        description:
          'Portfolio of Namuru Iwatani—full-stack software developer building web apps, backend data pipelines, and responsive browser interfaces.',
        canonicalPath: '/',
        robots: 'index, follow',
        ogType: 'website',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            person,
            {
              '@type': 'WebSite',
              name: 'Namuru Iwatani — Software Developer',
              url: origin,
              publisher: { '@id': `${origin}/#person` },
            },
          ],
        },
      };
  }
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

const PROD_ORIGIN = 'https://namuruiwatani.github.io/namuru-spatial';

export function useDocumentMeta(
  view: ResolvedView,
  projectId: string | null,
  currentPath: string,
): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const meta = buildMetaDescriptor(view, projectId, PROD_ORIGIN, currentPath);
    const fullUrl = `${PROD_ORIGIN}${meta.canonicalPath}`;
    const ogImageUrl = `${PROD_ORIGIN}/og-image.jpg`;

    document.title = meta.title;
    upsertCanonical(fullUrl);

    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('name', 'robots', meta.robots);

    upsertMetaTag('property', 'og:type', meta.ogType);
    upsertMetaTag('property', 'og:site_name', 'Namuru Iwatani');
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', fullUrl);
    upsertMetaTag('property', 'og:image', ogImageUrl);
    upsertMetaTag('property', 'og:image:type', 'image/jpeg');
    upsertMetaTag('property', 'og:image:width', '1200');
    upsertMetaTag('property', 'og:image:height', '630');
    upsertMetaTag('property', 'og:image:alt', meta.title);

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:url', fullUrl);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
    upsertMetaTag('name', 'twitter:image', ogImageUrl);
    upsertMetaTag('name', 'twitter:image:alt', meta.title);

    let ldEl = document.head.querySelector<HTMLScriptElement>('#namuru-jsonld');
    if (!ldEl) {
      ldEl = document.createElement('script');
      ldEl.id = 'namuru-jsonld';
      ldEl.type = 'application/ld+json';
      document.head.appendChild(ldEl);
    }
    ldEl.textContent = JSON.stringify(meta.jsonLd);
  }, [view, projectId, currentPath]);
}
