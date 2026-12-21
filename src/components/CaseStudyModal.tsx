import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { ProjectEntry } from '../data/universeData';
import { BrandMark } from './BrandMark';
import { useDialogA11y } from '../utils/useDialogA11y';

interface CaseStudyModalProps {
  project: ProjectEntry | null;
  projects: ProjectEntry[];
  onClose: () => void;
  onSelectProject: (project: ProjectEntry) => void;
}

function isSafeExternalUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  project,
  projects,
  onClose,
  onSelectProject,
}) => {
  const [imgError, setImgError] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const switchDirRef = useRef<-1 | 0 | 1>(0);
  const prevProjectIdRef = useRef<string | null>(null);
  const titleId = useId();

  const requestClose = useCallback(() => {
    if (isClosing) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const backdrop = dialogRef.current;
    const sheet = sheetRef.current;

    if (reduced || !backdrop || !sheet) {
      onClose();
      return;
    }

    setIsClosing(true);
    gsap.killTweensOf([backdrop, sheet]);
    gsap.to(sheet, {
      opacity: 0,
      y: 14,
      duration: 0.16,
      ease: 'power2.in',
    });
    gsap.to(backdrop, {
      opacity: 0,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        setIsClosing(false);
        onClose();
      },
    });
  }, [isClosing, onClose]);

  useEffect(() => {
    if (!project) {
      setIsClosing(false);
      prevProjectIdRef.current = null;
      switchDirRef.current = 0;
    }
  }, [project]);

  useLayoutEffect(() => {
    if (!project) return;
    setImgError(false);
    if (dialogRef.current) {
      dialogRef.current.scrollTop = 0;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const backdrop = dialogRef.current;
    const sheet = sheetRef.current;
    if (!backdrop || !sheet) return;

    const wasAlreadyOpen = Boolean(prevProjectIdRef.current);
    prevProjectIdRef.current = project.id;

    gsap.killTweensOf([backdrop, sheet]);

    if (reduced) {
      gsap.set([backdrop, sheet], { opacity: 1, x: 0, y: 0, scale: 1 });
      switchDirRef.current = 0;
      return;
    }

    if (!wasAlreadyOpen) {
      gsap.fromTo(
        backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: 'power2.out' },
      );
      gsap.fromTo(
        sheet,
        { opacity: 0, y: 22, scale: 0.99 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.28,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      );
    } else {
      const dir = switchDirRef.current || 1;
      gsap.fromTo(
        sheet,
        { opacity: 0.25, x: dir * 24 },
        {
          opacity: 1,
          x: 0,
          duration: 0.22,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      );
      switchDirRef.current = 0;
    }
  }, [project?.id]);

  useDialogA11y({
    open: Boolean(project),
    lockId: 'case-study-modal',
    containerRef: dialogRef,
    initialFocusRef: dialogRef,
    onClose: requestClose,
  });

  if (!project) return null;

  const currentIndex = projects.findIndex((p) => p.id === project.id);
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];

  const handleStep = (target: ProjectEntry, dir: -1 | 1) => {
    switchDirRef.current = dir;
    onSelectProject(target);
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-lenis-prevent=""
      className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-sumi/97 text-paper-white touch-pan-y focus:outline-none"
    >
      <div ref={sheetRef} className="container-editorial px-4 pb-12 sm:px-8 sm:pb-16 lg:px-12">
        <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between border-b border-paper-white/14 bg-sumi/95 px-4 py-4 backdrop-blur-sm sm:-mx-8 sm:px-8 sm:py-5 lg:-mx-12 lg:px-12">
          <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-xs tracking-[0.14em] text-stone uppercase">
            <BrandMark
              size={22}
              context="modal"
              interactive={false}
              physicsReactive={false}
              variant="void"
            />
            <span className="text-celadon">{project.index}</span>
            <span aria-hidden="true">/</span>
            <span
              className={
                project.classification === 'CONCEPTUAL PROJECT'
                  ? 'text-celadon'
                  : 'text-paper-white'
              }
            >
              {project.badgeLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={requestClose}
            aria-label="Close project details"
            data-cursor="magnetic"
            className="inline-flex items-center gap-2 border border-paper-white/22 px-4 py-2 font-mono-tabular text-xs tracking-[0.12em] text-paper-white uppercase transition-colors hover:border-celadon hover:text-celadon min-h-[44px]"
          >
            <span>Close</span>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-9">
            <p className="font-mono-tabular text-xs tracking-[0.16em] text-stone uppercase">
              {project.category}
            </p>
            <h2
              id={titleId}
              className="mt-3 font-display text-[clamp(1.5rem,5vw,4rem)] font-bold leading-[1.02] tracking-tight text-paper-white break-words"
            >
              {project.title}
            </h2>
            <p lang="ja" className="mt-3 font-kanji text-lg sm:text-xl tracking-[0.2em] text-celadon">
              {project.japaneseSubtitle}
            </p>
          </div>
          <div className="lg:col-span-3 flex lg:justify-end">
            <span
              aria-hidden="true"
              lang="ja"
              className="font-kanji text-7xl sm:text-8xl leading-none text-paper-white/18 select-none"
            >
              {project.kanjiAnchor}
            </span>
          </div>
        </div>

        <div className="mt-10 overflow-hidden border border-paper-white/12 bg-indigo-slate">
          {!imgError ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src={project.image}
                alt={project.imageAlt}
                width={project.imageWidth}
                height={project.imageHeight}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-sumi/40 via-transparent to-transparent" />
            </div>
          ) : (
            <div className="flex aspect-[16/9] w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(131,178,164,0.16),#0f141d_70%)] p-8 text-center">
              <span aria-hidden="true" className="font-kanji text-6xl text-celadon">
                {project.kanjiAnchor}
              </span>
              <span className="mt-4 font-display text-2xl font-bold text-paper-white">
                {project.title}
              </span>
            </div>
          )}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <h3 className="font-mono-tabular text-xs tracking-[0.2em] text-celadon uppercase">
              01. Overview
            </h3>
            <p className="text-base sm:text-lg leading-relaxed text-paper-white/90">
              {project.summary}
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-stone">
              {project.narrative}
            </p>

            {(isSafeExternalUrl(project.repoUrl) || isSafeExternalUrl(project.liveUrl)) && (
              <div className="flex flex-wrap gap-6 pt-4 font-mono-tabular text-xs uppercase tracking-[0.14em]">
                {isSafeExternalUrl(project.repoUrl) && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="magnetic"
                    className="inline-flex items-center gap-2 border-b border-celadon pb-1 text-celadon transition-opacity hover:opacity-80 min-h-[44px]"
                  >
                    <span>Source on GitHub</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {isSafeExternalUrl(project.liveUrl) && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="magnetic"
                    className="inline-flex items-center gap-2 border-b border-paper-white/40 pb-1 text-paper-white transition-colors hover:border-celadon hover:text-celadon min-h-[44px]"
                  >
                    <span>Visit Live Site</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-8 border-t border-paper-white/12 pt-8 lg:border-t-0 lg:border-l lg:border-paper-white/12 lg:pl-10 lg:pt-0">
            <div>
              <h3 className="font-mono-tabular text-xs tracking-[0.2em] text-celadon uppercase">
                02. Implementation Notes
              </h3>
              <ul className="mt-5 space-y-4">
                {project.architecture.map((line, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm leading-relaxed text-paper-white/85"
                  >
                    <span className="font-mono-tabular text-xs text-celadon pt-0.5">
                      0{i + 1}
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-paper-white/12 pt-6">
              <h3 className="font-mono-tabular text-xs tracking-[0.2em] text-stone uppercase">
                03. Technologies
              </h3>
              <p className="mt-3 font-mono-tabular text-xs leading-loose text-paper-white/85">
                {project.stack.join('  ·  ')}
              </p>
            </div>
          </div>
        </div>

        <nav
          aria-label="Project navigation"
          className="mt-16 grid grid-cols-1 gap-6 border-t border-paper-white/14 pt-8 sm:grid-cols-2"
        >
          <button
            type="button"
            onClick={() => handleStep(prevProject, -1)}
            data-cursor="magnetic"
            className="flex items-center justify-between border-b border-paper-white/14 pb-5 text-left transition-colors hover:border-celadon min-h-[64px]"
          >
            <div>
              <span className="font-mono-tabular text-xs tracking-[0.14em] text-stone uppercase">
                Previous Project
              </span>
              <p className="mt-1 font-display text-lg font-bold text-paper-white">
                {prevProject.index}. {prevProject.title}
              </p>
            </div>
            <ArrowLeft className="h-5 w-5 text-celadon shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => handleStep(nextProject, 1)}
            data-cursor="magnetic"
            className="flex items-center justify-between border-b border-paper-white/14 pb-5 text-left transition-colors hover:border-celadon min-h-[64px]"
          >
            <div>
              <span className="font-mono-tabular text-xs tracking-[0.14em] text-stone uppercase">
                Next Project
              </span>
              <p className="mt-1 font-display text-lg font-bold text-paper-white">
                {nextProject.index}. {nextProject.title}
              </p>
            </div>
            <ArrowRight className="h-5 w-5 text-celadon shrink-0" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </div>
  );
};
