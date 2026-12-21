import React from 'react';
import { appHref } from '../utils/routing';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectEntry, type RouteId } from '../data/universeData';
import { BrandMark } from '../components/BrandMark';
import { FitLine } from '../components/FitLine';
import { HomeBackdrop } from '../components/HomeBackdrop';
import { TensionAxisCanvas } from '../components/TensionAxisCanvas';
import {
  FluidTextAperture,
  PhysicsFluidText,
  WavePathTypography,
} from '../components/KineticTypography';
import opticalImg from '../assets/images/work_optical_celadon_1797438411176.jpg';

interface HomeViewProps {
  onNavigate: (route: RouteId) => void;
  onSelectProject: (project: ProjectEntry) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, onSelectProject }) => {
  const handleChapterLink = (e: React.MouseEvent<HTMLAnchorElement>, target: RouteId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(target);
  };

  return (
    <div className="relative z-10 bg-indigo-slate text-paper-white overflow-x-clip">
      <h1 className="sr-only">Namuru Iwatani — Software Developer</h1>

      <div className="relative overflow-hidden">
        <HomeBackdrop />

        <section className="relative z-10 hidden md:flex min-h-screen flex-col justify-between px-8 pt-24 pb-10 lg:px-12 lg:pr-24">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <p className="font-mono-tabular text-xs tracking-[0.16em] text-stone uppercase">
                00 · Software Developer
              </p>
            </div>
            <span
              aria-hidden="true"
              lang="ja"
              className="writing-vertical font-kanji text-xl tracking-[0.28em] text-paper-white/85 select-none"
            >
              流動する宇宙
            </span>
          </div>

          <div className="my-auto py-4">
            <FitLine
              textForMeasure="NAMURU"
              textClassName="font-display font-extrabold tracking-[-0.04em]"
              minPx={64}
              maxPx={188}
              fillRatio={0.74}
            >
              <div className="text-paper-white">
                <PhysicsFluidText text="NAMURU" sensitivity={0.85} />
              </div>
            </FitLine>

            <div className="relative my-3 grid grid-cols-12 items-center gap-4 border-y border-paper-white/14 py-3">
              <div className="col-span-3 flex items-center gap-4">
                <BrandMark size={52} context="hero" variant="dark" interactive physicsReactive />
                <span className="font-mono-tabular text-xs tracking-[0.14em] text-stone uppercase">
                  Interactive axis
                </span>
              </div>

              <div className="col-span-6 h-16">
                <TensionAxisCanvas />
              </div>

              <div className="col-span-3 text-right">
                <span lang="ja" className="font-kanji text-sm tracking-[0.18em] text-celadon">
                  岩谷 奈夢瑠
                </span>
              </div>
            </div>

            <FitLine
              textForMeasure="IWATANI"
              textClassName="font-display font-extrabold tracking-[-0.04em]"
              minPx={64}
              maxPx={188}
              fillRatio={0.74}
              className="text-right"
            >
              <div className="text-stroke-ivory hover:text-paper-white transition-colors">
                <PhysicsFluidText text="IWATANI" sensitivity={0.85} />
              </div>
            </FitLine>
          </div>

        <nav
          aria-label="Section links"
          className="flex items-center justify-between border-t border-paper-white/12 pt-5 font-mono-tabular text-xs"
        >
          <div className="flex items-center gap-8">
            <a
              href={appHref('/works')}
              onClick={(e) => handleChapterLink(e, 'works')}
              data-cursor="magnetic"
              className="inline-flex items-center gap-2 tracking-[0.16em] text-paper-white uppercase hover:text-celadon transition-colors whitespace-nowrap shrink-0"
            >
              <span>01. Works</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-celadon" aria-hidden="true" />
            </a>
            <a
              href={appHref('/about')}
              onClick={(e) => handleChapterLink(e, 'about')}
              data-cursor="magnetic"
              className="tracking-[0.16em] text-stone uppercase hover:text-paper-white transition-colors whitespace-nowrap shrink-0"
            >
              02. About
            </a>
            <a
              href={appHref('/contact')}
              onClick={(e) => handleChapterLink(e, 'contact')}
              data-cursor="magnetic"
              className="tracking-[0.16em] text-stone uppercase hover:text-paper-white transition-colors whitespace-nowrap shrink-0"
            >
              03. Contact
            </a>
          </div>

          <span className="text-stone">Scroll ↓</span>
        </nav>
      </section>

      <section className="relative z-10 flex md:hidden min-h-screen flex-col justify-between px-4 pt-20 pb-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <BrandMark size={34} context="hero" variant="dark" interactive physicsReactive={false} />
            <p className="font-mono-tabular text-xs tracking-[0.16em] text-stone uppercase">
              00 · Software Developer
            </p>
          </div>
          <span
            aria-hidden="true"
            lang="ja"
            className="writing-vertical font-kanji text-base tracking-[0.26em] text-paper-white/85 select-none"
          >
            流動する宇宙
          </span>
        </div>

        <div className="my-auto py-6 space-y-4">
          <FitLine
            textForMeasure="NAMURU"
            textClassName="font-display font-extrabold tracking-[-0.03em]"
            minPx={32}
            maxPx={96}
            fillRatio={0.95}
          >
            <div className="text-paper-white">NAMURU</div>
          </FitLine>

          <div className="h-12 border-y border-paper-white/14 py-1">
            <TensionAxisCanvas />
          </div>

          <FitLine
            textForMeasure="IWATANI"
            textClassName="font-display font-extrabold tracking-[-0.03em]"
            minPx={32}
            maxPx={96}
            fillRatio={0.95}
            className="text-right"
          >
            <div className="text-stroke-mineral">IWATANI</div>
          </FitLine>
        </div>

        <nav
          aria-label="Mobile section links"
          className="grid grid-cols-2 gap-3 border-t border-paper-white/14 bg-indigo-slate/75 backdrop-blur-xs pt-5 font-mono-tabular text-xs uppercase tracking-[0.14em]"
        >
          <a
            href={appHref('/works')}
            onClick={(e) => handleChapterLink(e, 'works')}
            className="flex items-center justify-between border border-paper-white/20 px-4 py-3 text-left text-paper-white min-h-[48px]"
          >
            <span>01. Works</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-celadon" aria-hidden="true" />
          </a>
          <a
            href={appHref('/about')}
            onClick={(e) => handleChapterLink(e, 'about')}
            className="flex items-center justify-between border border-paper-white/20 px-4 py-3 text-left text-paper-white min-h-[48px]"
          >
            <span>02. About</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-celadon" aria-hidden="true" />
          </a>
          <a
            href={appHref('/contact')}
            onClick={(e) => handleChapterLink(e, 'contact')}
            className="col-span-2 flex items-center justify-between border border-paper-white/20 px-4 py-3 text-left text-paper-white min-h-[48px]"
          >
            <span>03. Contact</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-celadon" aria-hidden="true" />
          </a>
        </nav>
      </section>
      </div>

      <section className="border-t border-paper-white/10 py-14 sm:py-24">
        <h2 className="sr-only">Portfolio Overview & Featured Project</h2>
        <div className="hidden sm:block">
          <WavePathTypography />
        </div>

        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 lg:pr-24">
          <FluidTextAperture headline="流動する宇宙" imageSrc={opticalImg} />

          <div className="mt-8 grid grid-cols-1 gap-8 border-t border-paper-white/10 pt-8 md:grid-cols-12 md:items-end">
            <p className="md:col-span-6 text-sm sm:text-base leading-relaxed text-stone">
              From production web apps and data pipelines to static publishing and browser graphics,
              this portfolio brings together recent client work and open-source repositories.
            </p>

            <div className="md:col-span-6 flex flex-wrap md:justify-end gap-6 font-mono-tabular text-xs uppercase tracking-[0.14em]">
              <button
                type="button"
                onClick={() => onSelectProject(PROJECTS[0])}
                data-cursor="view"
                className="inline-flex items-center gap-2 text-celadon hover:underline min-h-[44px]"
              >
                <span>Featured: {PROJECTS[0].title}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <a
                href={appHref('/works')}
                onClick={(e) => handleChapterLink(e, 'works')}
                data-cursor="magnetic"
                className="inline-flex items-center text-paper-white hover:text-celadon transition-colors min-h-[44px]"
              >
                All Works →
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
