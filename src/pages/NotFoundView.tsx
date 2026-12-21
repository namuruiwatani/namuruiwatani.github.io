import React from 'react';
import { appHref } from '../utils/routing';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { RouteId } from '../data/universeData';

interface NotFoundViewProps {
  pathname: string;
  onNavigate: (route: RouteId) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ pathname, onNavigate }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, route: RouteId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <section className="relative z-10 flex min-h-screen flex-col justify-between overflow-x-clip bg-sumi px-4 pt-24 pb-24 text-paper-white sm:px-8 sm:pt-32 lg:px-12 lg:pr-24">
      <div className="container-editorial my-auto space-y-10">
        <p className="font-mono-tabular text-xs tracking-[0.16em] text-celadon uppercase">
          404 · Not Found · <span lang="ja">迷路</span>
        </p>

        <div className="grid grid-cols-1 gap-8 border-y border-paper-white/14 py-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8 space-y-5">
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-paper-white">
              Page Not Found
            </h1>
            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-stone">
              No page or project exists at{' '}
              <code className="font-mono-tabular text-paper-white">{pathname}</code>.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <span
              aria-hidden="true"
              lang="ja"
              className="font-kanji text-8xl sm:text-9xl leading-none text-paper-white/14 select-none"
            >
              無
            </span>
          </div>
        </div>

        <nav aria-label="Recovery destinations" className="flex flex-wrap gap-4">
          <a
            href={appHref('/')}
            onClick={(e) => handleLink(e, 'home')}
            data-cursor="magnetic"
            className="inline-flex items-center gap-2 border border-celadon bg-celadon px-5 py-3 font-mono-tabular text-xs font-medium tracking-[0.14em] text-sumi uppercase hover:bg-celadon/90 min-h-[44px]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </a>

          <a
            href={appHref('/works')}
            onClick={(e) => handleLink(e, 'works')}
            data-cursor="magnetic"
            className="inline-flex items-center gap-2 border border-paper-white/24 px-5 py-3 font-mono-tabular text-xs tracking-[0.14em] text-paper-white uppercase hover:border-celadon hover:text-celadon min-h-[44px]"
          >
            <span>01. Works</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

        </nav>
      </div>
    </section>
  );
};
