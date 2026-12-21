import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { X } from 'lucide-react';
import { IDENTITY, type RouteId } from '../data/universeData';
import { organismPhysics } from '../physics/organismPhysics';
import { BrandMark } from './BrandMark';
import { useDialogA11y } from '../utils/useDialogA11y';
import { appHref } from '../utils/routing';

interface SpatialIndexProps {
  activeRoute: RouteId | 'not-found';
  onNavigate: (route: RouteId) => void;
  lightSurface: boolean;
  backgroundInert?: boolean;
}

const COORDINATES: Array<{
  id: RouteId;
  href: string;
  index: string;
  label: string;
  kanji: string;
}> = [
  { id: 'home', href: '/', index: '00', label: 'Home', kanji: '宇' },
  { id: 'works', href: '/works', index: '01', label: 'Works', kanji: '作' },
  { id: 'about', href: '/about', index: '02', label: 'About', kanji: '人' },
  { id: 'contact', href: '/contact', index: '03', label: 'Contact', kanji: '連' },
];

export const SpatialIndex: React.FC<SpatialIndexProps> = ({
  activeRoute,
  onNavigate,
  lightSurface,
  backgroundInert = false,
}) => {
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeDrawerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return organismPhysics.subscribe((snap) => {
      setScrollRatio(snap.scrollProgress);
    });
  }, []);

  const closeOverlay = useCallback(() => {
    setOverlayOpen(false);
  }, []);

  useDialogA11y({
    open: overlayOpen,
    lockId: 'spatial-index-drawer',
    containerRef: drawerRef,
    initialFocusRef: closeDrawerRef,
    onClose: closeOverlay,
  });

  useEffect(() => {
    if (!overlayOpen || !drawerRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = drawerRef.current;
    gsap.killTweensOf(el);
    if (reduced) {
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.1 });
    } else {
      gsap.fromTo(
        el,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.22, ease: 'power3.out', clearProps: 'transform' },
      );
    }
    return () => {
      gsap.killTweensOf(el);
    };
  }, [overlayOpen]);

  const activeCoord =
    COORDINATES.find((c) => c.id === activeRoute) ||
    ({ id: 'home', href: '/', index: '404', label: 'Not Found', kanji: '迷' } as const);

  const handleSelect = (id: RouteId) => {
    setOverlayOpen(false);
    onNavigate(id);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: RouteId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    handleSelect(id);
  };

  const inkPrimary = lightSurface ? 'text-ink' : 'text-paper-white';
  const inkMuted = lightSurface ? 'text-ink-muted' : 'text-stone';
  const accentText = lightSurface ? 'text-verdigris' : 'text-celadon';
  const accentBg = lightSurface ? 'bg-verdigris' : 'bg-celadon';
  const borderCol = lightSurface ? 'border-ink/20' : 'border-paper-white/20';
  const railBorder = lightSurface ? 'border-ink/14' : 'border-paper-white/14';

  const chromeInert = backgroundInert || overlayOpen;

  return (
    <>
      <div inert={chromeInert}>
        <div className="fixed top-4 left-4 z-40 sm:top-7 sm:left-8">
          <a
            href={appHref('/')}
            onClick={(e) => handleLinkClick(e, 'home')}
            aria-label="Return to Home"
            data-cursor="magnetic"
            className={`brand-trigger group flex items-center gap-3 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-4 ${
              lightSurface ? 'focus-visible:outline-verdigris' : 'focus-visible:outline-celadon'
            }`}
          >
            <BrandMark
              size={30}
              context="nav"
              interactive={false}
              physicsReactive={false}
              variant={lightSurface ? 'light' : 'dark'}
            />
            <span
              className={`font-mono-tabular text-xs tracking-[0.14em] uppercase transition-colors ${inkMuted}`}
            >
              <span className={`${inkPrimary} font-medium`}>{activeCoord.index}</span>
              <span className="hidden sm:inline"> · {activeCoord.label}</span>
            </span>
          </a>
        </div>

        <div className="fixed top-4 right-4 z-40 sm:top-7 sm:right-8">
          <button
            type="button"
            onClick={() => setOverlayOpen(true)}
            aria-expanded={overlayOpen}
            aria-label="Open navigation menu"
            data-cursor="magnetic"
            className={`inline-flex items-center gap-2 border ${borderCol} px-4 py-2 font-mono-tabular text-xs tracking-[0.14em] uppercase transition-colors min-h-[44px] ${
              lightSurface
                ? 'bg-porcelain/90 text-ink hover:border-verdigris hover:text-verdigris'
                : 'bg-indigo-slate/85 text-paper-white hover:border-celadon hover:text-celadon'
            }`}
          >
            <span aria-hidden="true" lang="ja" className={`font-kanji text-sm ${accentText}`}>
              目
            </span>
            <span>Menu</span>
          </button>
        </div>

        <nav
          aria-label="Site sections"
          className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 lg:flex flex-col items-end"
        >
          <div className={`relative flex flex-col items-end gap-4 border-r ${railBorder} pr-4`}>
            <span
              aria-hidden="true"
              className={`absolute -right-[2px] h-4 w-[3px] ${accentBg} transition-transform duration-150`}
              style={{
                transform: `translateY(${(scrollRatio * 140).toFixed(1)}px)`,
              }}
            />

            {COORDINATES.map((item) => {
              const active = activeRoute === item.id;
              return (
                <a
                  key={item.id}
                  href={appHref(item.href)}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  aria-current={active ? 'page' : undefined}
                  aria-label={`${item.index}. ${item.label}`}
                  data-cursor="magnetic"
                  className={`group flex items-center gap-2 text-right transition-colors min-h-[36px] ${
                    active
                      ? accentText
                      : lightSurface
                        ? 'text-ink-muted hover:text-ink'
                        : 'text-stone hover:text-paper-white'
                  }`}
                >
                  <span className="font-mono-tabular text-xs tracking-[0.12em] uppercase opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    {item.label}
                  </span>
                  <span aria-hidden="true" lang="ja" className="font-kanji text-base leading-none">
                    {item.kanji}
                  </span>
                  <span className="font-mono-tabular text-xs">{item.index}</span>
                </a>
              );
            })}
          </div>
        </nav>
      </div>

      {overlayOpen && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          tabIndex={-1}
          data-lenis-prevent=""
          className="fixed inset-0 z-[65] flex flex-col justify-between bg-[#0d1119] px-5 py-6 text-paper-white sm:px-12 sm:py-10 overflow-y-auto overscroll-contain touch-pan-y focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-paper-white/14 pb-5">
            <div className="flex items-center gap-3">
              <BrandMark
                size={24}
                context="overlay"
                interactive={false}
                physicsReactive={false}
                variant="void"
              />
              <span className="font-mono-tabular text-xs tracking-[0.2em] text-stone uppercase">
                {IDENTITY.fullName} · {IDENTITY.roleTitle}
              </span>
            </div>
            <button
              ref={closeDrawerRef}
              type="button"
              onClick={closeOverlay}
              aria-label="Close navigation menu"
              data-cursor="magnetic"
              className="inline-flex items-center gap-2 border border-paper-white/22 px-4 py-2 font-mono-tabular text-xs tracking-[0.14em] text-paper-white uppercase hover:border-celadon hover:text-celadon min-h-[44px]"
            >
              <span>Close</span>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Primary sections" className="my-auto py-8">
            <ul className="divide-y divide-paper-white/10">
              {COORDINATES.map((item) => {
                const active = activeRoute === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={appHref(item.href)}
                      onClick={(e) => handleLinkClick(e, item.id)}
                      aria-current={active ? 'page' : undefined}
                      data-cursor="magnetic"
                      className="group flex w-full items-baseline justify-between py-5 text-left transition-transform duration-200 hover:translate-x-2 min-h-[64px]"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-8">
                        <span className="font-mono-tabular text-xs text-celadon">
                          {item.index}
                        </span>
                        <span
                          className={`font-display text-3xl sm:text-6xl font-bold tracking-tight transition-colors ${
                            active
                              ? 'text-celadon'
                              : 'text-paper-white group-hover:text-celadon'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        lang="ja"
                        className="font-kanji text-2xl sm:text-4xl text-stone/70 group-hover:text-celadon transition-colors"
                      >
                        {item.kanji}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-paper-white/14 pt-5 font-mono-tabular text-xs text-stone">
            <span>{IDENTITY.email}</span>
            <span>github.com/{IDENTITY.githubHandle}</span>
          </div>
        </div>
      )}
    </>
  );
};
