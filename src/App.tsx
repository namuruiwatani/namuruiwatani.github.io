import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  IDENTITY,
  PROJECTS,
  type KanjiMotif,
  type ProjectEntry,
  type RouteId,
} from './data/universeData';
import { organismPhysics } from './physics/organismPhysics';
import { scrollLock } from './utils/scrollLock';
import {
  appHref,
  buildAppPath,
  normalizePathname,
  parseAppUrl,
  type ResolvedView,
} from './utils/routing';
import { useDocumentMeta } from './seo/useDocumentMeta';
import { PALETTE } from './styles/palette';
import { BrandMark } from './components/BrandMark';
import { SpatialIndex } from './components/SpatialIndex';
import { FluidTransition } from './components/FluidTransition';
import { OpeningSequence } from './components/OpeningSequence';
import { CustomCursor } from './components/CustomCursor';
import { CaseStudyModal } from './components/CaseStudyModal';
import { HomeView } from './pages/HomeView';
import { WorksView } from './pages/WorksView';
import { AboutView } from './pages/AboutView';
import { ContactView } from './pages/ContactView';
import { NotFoundView } from './pages/NotFoundView';

gsap.registerPlugin(ScrollTrigger);

const CHAPTER_META: Record<
  ResolvedView,
  { index: string; kanji: string; title: string; bg: string; light: boolean }
> = {
  home: { index: '00', kanji: '宇', title: 'Home', bg: PALETTE.dark.ink, light: false },
  works: { index: '01', kanji: '作', title: 'Works', bg: PALETTE.light.porcelain, light: true },
  about: { index: '02', kanji: '人', title: 'About', bg: PALETTE.dark.graphite, light: false },
  contact: { index: '03', kanji: '連', title: 'Contact', bg: PALETTE.light.alabaster, light: true },
  'not-found': { index: '404', kanji: '迷', title: 'Not Found', bg: PALETTE.dark.void, light: false },
};

export default function App() {
  const initialParsed =
    typeof window !== 'undefined'
      ? parseAppUrl(window.location.pathname)
      : { view: 'home' as ResolvedView, projectId: null, canonicalPath: '/' };

  const [route, setRoute] = useState<ResolvedView>(initialParsed.view);
  const [pathname, setPathname] = useState<string>(initialParsed.canonicalPath);
  const [introActive, setIntroActive] = useState<boolean>(
    initialParsed.view === 'home' && !initialParsed.projectId,
  );
  const [activeKanji, setActiveKanji] = useState<KanjiMotif['id'] | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectEntry | null>(() =>
    initialParsed.projectId
      ? PROJECTS.find((p) => p.id === initialParsed.projectId) || null
      : null,
  );
  const [transitionActive, setTransitionActive] = useState(false);
  const [transitionMeta, setTransitionMeta] = useState(CHAPTER_META[initialParsed.view]);

  const lenisRef = useRef<Lenis | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const rafSwapRef = useRef<number | null>(null);
  const routeRef = useRef<ResolvedView>(route);
  const selectedProjectRef = useRef<ProjectEntry | null>(selectedProject);
  const returnPathBeforeModalRef = useRef<string>(
    initialParsed.projectId ? '/works' : initialParsed.canonicalPath,
  );

  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  useEffect(() => {
    selectedProjectRef.current = selectedProject;
  }, [selectedProject]);

  useDocumentMeta(route, selectedProject?.id ?? null, pathname);

  const clearPendingTransition = useCallback(() => {
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    if (rafSwapRef.current !== null) {
      cancelAnimationFrame(rafSwapRef.current);
      rafSwapRef.current = null;
    }
    if (stageRef.current) {
      gsap.killTweensOf(stageRef.current);
    }
  }, []);

  const syncScrollTo = useCallback((y: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { immediate: true });
    } else {
      window.scrollTo(0, y);
    }
    ScrollTrigger.refresh();
  }, []);

  useEffect(() => {
    organismPhysics.start();
    scrollLock.registerPhysicsHook((locked) => {
      organismPhysics.setScrollLocked(locked);
      if (!locked) {
        ScrollTrigger.refresh();
      }
    });
    return () => {
      organismPhysics.stop();
      scrollLock.registerPhysicsHook(null);
      clearPendingTransition();
    };
  }, [clearPendingTransition]);

  useEffect(() => {
    if (route !== 'not-found') {
      organismPhysics.setRoute(route);
    }
  }, [route]);

  useEffect(() => {
    organismPhysics.setActiveKanji(activeKanji);
  }, [activeKanji]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    scrollLock.registerLenis(lenis);
    lenis.on('scroll', () => ScrollTrigger.update());

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      scrollLock.registerLenis(null);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const runChapterTransition = useCallback(
    (
      nextRoute: ResolvedView,
      opts: {
        pushHistory: boolean;
        targetPath: string;
        targetProject?: ProjectEntry | null;
      },
    ) => {
      clearPendingTransition();

      if (opts.pushHistory && normalizePathname(window.location.pathname) !== opts.targetPath) {
        window.history.pushState({ route: nextRoute }, '', appHref(opts.targetPath));
      }
      setPathname(opts.targetPath);

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const stage = stageRef.current;

      if (reduced || !stage) {
        setSelectedProject(opts.targetProject ?? null);
        setRoute(nextRoute);
        syncScrollTo(0);
        if (stage) {
          gsap.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 0.1 });
        }
        return;
      }

      setTransitionMeta(CHAPTER_META[nextRoute]);
      setTransitionActive(true);

      gsap.to(stage, {
        opacity: 0,
        y: -10,
        duration: 0.14,
        ease: 'power2.in',
      });

      swapTimerRef.current = window.setTimeout(() => {
        setSelectedProject(opts.targetProject ?? null);
        setRoute(nextRoute);
        syncScrollTo(0);

        rafSwapRef.current = requestAnimationFrame(() => {
          rafSwapRef.current = null;
          if (stageRef.current) {
            gsap.fromTo(
              stageRef.current,
              { opacity: 0, y: 12 },
              {
                opacity: 1,
                y: 0,
                duration: 0.26,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              },
            );
          }
          setTransitionActive(false);
        });
      }, 160);

      finishTimerRef.current = window.setTimeout(() => {
        setTransitionActive(false);
        if (stageRef.current) {
          gsap.set(stageRef.current, { clearProps: 'transform,opacity' });
        }
      }, 450);
    },
    [clearPendingTransition, syncScrollTo],
  );

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseAppUrl(window.location.pathname);
      const nextProject = parsed.projectId
        ? PROJECTS.find((p) => p.id === parsed.projectId) || null
        : null;

      if (!parsed.projectId) {
        returnPathBeforeModalRef.current = parsed.canonicalPath;
      }

      if (parsed.view === routeRef.current) {
        setPathname(parsed.canonicalPath);
        setSelectedProject(nextProject);
        return;
      }

      runChapterTransition(parsed.view, {
        pushHistory: false,
        targetPath: parsed.canonicalPath,
        targetProject: nextProject,
      });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [runChapterTransition]);

  const handleNavigate = useCallback(
    (nextRoute: RouteId) => {
      const targetPath = buildAppPath(nextRoute);

      if (nextRoute === route && !selectedProject) {
        if (lenisRef.current) lenisRef.current.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      returnPathBeforeModalRef.current = targetPath;
      runChapterTransition(nextRoute, {
        pushHistory: true,
        targetPath,
        targetProject: null,
      });
    },
    [route, selectedProject, runChapterTransition],
  );

  const handleSelectProject = useCallback((project: ProjectEntry) => {
    if (!selectedProjectRef.current) {
      returnPathBeforeModalRef.current = normalizePathname(window.location.pathname);
    }
    const nextUrl = buildAppPath('works', { projectId: project.id });
    if (normalizePathname(window.location.pathname) !== nextUrl) {
      window.history.pushState({ projectId: project.id }, '', appHref(nextUrl));
    }
    setPathname(nextUrl);
    setSelectedProject(project);
  }, []);

  const handleCloseProject = useCallback(() => {
    setSelectedProject(null);
    const restorePath = returnPathBeforeModalRef.current.startsWith('/works/')
      ? '/works'
      : returnPathBeforeModalRef.current;
    if (normalizePathname(window.location.pathname) !== restorePath) {
      window.history.pushState({ path: restorePath }, '', appHref(restorePath));
    }
    setPathname(restorePath);
  }, []);

  const handleFooterLink = (e: React.MouseEvent<HTMLAnchorElement>, target: RouteId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    handleNavigate(target);
  };

  const chapter = CHAPTER_META[route];
  const overlayBlocking = Boolean(selectedProject) || introActive;

  return (
    <div
      className="relative min-h-screen transition-colors duration-300"
      style={{
        backgroundColor: chapter.bg,
        color: chapter.light ? PALETTE.light.text : PALETTE.dark.text,
      }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[95] focus:bg-celadon focus:px-4 focus:py-2 focus:font-mono-tabular focus:text-xs focus:font-medium focus:text-sumi focus:uppercase"
      >
        Skip to content
      </a>

      <CustomCursor lightSurface={chapter.light} />

        {introActive && <OpeningSequence onComplete={() => setIntroActive(false)} />}

      <FluidTransition
        active={transitionActive}
        markerIndex={transitionMeta.index}
        markerKanji={transitionMeta.kanji}
        markerTitle={transitionMeta.title}
        targetSurfaceBg={transitionMeta.bg}
        targetLight={transitionMeta.light}
      />

      <SpatialIndex
        activeRoute={route}
        onNavigate={handleNavigate}
        lightSurface={chapter.light}
        backgroundInert={overlayBlocking}
      />

      <main
        ref={stageRef}
        id="main-content"
        inert={overlayBlocking}
        className="relative z-10 min-h-screen will-change-transform"
      >
        {route === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onSelectProject={handleSelectProject}
          />
        )}
        {route === 'works' && <WorksView onSelectProject={handleSelectProject} />}
        {route === 'about' && <AboutView activeKanji={activeKanji} onSelectKanji={setActiveKanji} />}
        {route === 'contact' && <ContactView />}
        {route === 'not-found' && (
          <NotFoundView pathname={pathname} onNavigate={handleNavigate} />
        )}
      </main>

      {route !== 'contact' && (
        <footer
          inert={overlayBlocking}
          className={`relative z-10 border-t px-4 py-7 sm:px-8 lg:px-12 lg:pr-24 ${
            chapter.light
              ? 'border-ink/14 text-ink-muted'
              : 'border-paper-white/10 text-stone'
          }`}
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 font-mono-tabular text-xs">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div className="brand-trigger inline-flex items-center gap-3">
                <BrandMark
                  size={24}
                  context="footer"
                  interactive
                  physicsReactive={false}
                  variant={chapter.light ? 'light' : 'dark'}
                />
                <span>
                  {IDENTITY.fullName} · {IDENTITY.roleTitle}
                </span>
              </div>
              <nav aria-label="Footer navigation" className="hidden sm:flex items-center gap-4">
                <a
                  href={appHref('/works')}
                  onClick={(e) => handleFooterLink(e, 'works')}
                  className={chapter.light ? 'hover:text-verdigris' : 'hover:text-celadon'}
                >
                  Works
                </a>
                <a
                  href={appHref('/about')}
                  onClick={(e) => handleFooterLink(e, 'about')}
                  className={chapter.light ? 'hover:text-verdigris' : 'hover:text-celadon'}
                >
                  About
                </a>
                <a
                  href={appHref('/contact')}
                  onClick={(e) => handleFooterLink(e, 'contact')}
                  className={chapter.light ? 'hover:text-verdigris' : 'hover:text-celadon'}
                >
                  Contact
                </a>
              </nav>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href={IDENTITY.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={chapter.light ? 'hover:text-verdigris' : 'hover:text-celadon'}
              >
                GitHub
              </a>
              <a
                href={IDENTITY.blogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={chapter.light ? 'hover:text-verdigris' : 'hover:text-celadon'}
              >
                Blog
              </a>
              <a
                href={`mailto:${IDENTITY.email}`}
                className={chapter.light ? 'hover:text-verdigris' : 'hover:text-celadon'}
              >
                {IDENTITY.email}
              </a>
            </div>
          </div>
        </footer>
      )}

      <CaseStudyModal
        project={selectedProject}
        projects={PROJECTS}
        onClose={handleCloseProject}
        onSelectProject={handleSelectProject}
      />
    </div>
  );
}
