import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { COMMERCIAL_EXPERIENCE, PROJECTS, type ProjectEntry } from '../data/universeData';
import { OpticalImagePlate } from '../components/OpticalImagePlate';

interface WorksViewProps {
  onSelectProject: (project: ProjectEntry) => void;
}

function getKanjiPlateLabel(idx: string) {
  return idx === '01' ? '第一図' : '第二図';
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

export const WorksView: React.FC<WorksViewProps> = ({ onSelectProject }) => {
  return (
    <div className="relative z-10 min-h-screen overflow-x-clip bg-porcelain text-ink px-4 pt-24 pb-24 sm:px-8 sm:pt-32 sm:pb-28 lg:px-12 lg:pr-24">
      <div className="mx-auto max-w-[1440px]">
        <header className="grid grid-cols-1 gap-8 border-b border-ink/16 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 flex items-start gap-6 sm:gap-8">
            <span
              aria-hidden="true"
              lang="ja"
              className="writing-vertical font-kanji text-lg sm:text-xl tracking-[0.26em] text-verdigris select-none pt-1"
            >
              作品集・二〇二六
            </span>
            <div>
              <p className="font-mono-tabular text-xs tracking-[0.16em] text-ink-muted uppercase">
                01 · Projects & Experience
              </p>
              <h1 className="mt-2 font-display text-[clamp(2rem,6vw,3.75rem)] font-bold leading-[1.02] tracking-tight text-ink">
                Selected Works
              </h1>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col lg:items-end justify-end">
            <p className="text-sm sm:text-base leading-relaxed text-ink-soft lg:text-right max-w-md">
              Two personal repositories — YUNI and AMANE — alongside collaborative full-stack client
              work from 2025.
            </p>
          </div>
        </header>

        <div className="divide-y divide-ink/14 border-b border-ink/14">
          {PROJECTS.map((project, idx) => {
            const reversed = idx % 2 === 1;
            const aspectClassName =
              project.id === 'amane' ? 'aspect-[2366/1424]' : 'aspect-[16/9]';

            return (
              <article
                key={project.id}
                className="grid grid-cols-1 gap-8 py-14 sm:py-16 lg:grid-cols-12 lg:items-stretch lg:gap-10"
              >
                <div
                  onClick={() => onSelectProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProject(project);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${project.title} details`}
                  data-cursor="view"
                  className={`group lg:col-span-7 cursor-pointer ${
                    reversed ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <OpticalImagePlate
                    src={project.image}
                    alt={project.imageAlt}
                    aspectClassName={aspectClassName}
                    fallbackKanji={project.kanjiAnchor}
                    fallbackTitle={project.title}
                    width={project.imageWidth}
                    height={project.imageHeight}
                    priority={idx === 0}
                    frameClassName="border border-ink/12"
                  />
                </div>

                <div
                  className={`lg:col-span-5 flex flex-col justify-between gap-6 ${
                    reversed ? 'lg:order-1 lg:pr-4' : 'lg:order-2 lg:pl-4'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between font-mono-tabular text-xs tracking-[0.14em] text-ink-muted uppercase">
                      <span>
                        <span className="text-verdigris font-medium">{project.index}</span> ·{' '}
                        {project.badgeLabel}
                      </span>
                      <span>{project.year}</span>
                    </div>

                    <div className="flex items-baseline justify-between gap-4">
                      <div>
                        <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink">
                          {project.title}
                        </h2>
                        <p className="mt-1 font-mono-tabular text-xs tracking-[0.12em] text-ink-muted uppercase">
                          {project.category}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        lang="ja"
                        className="font-kanji text-xl text-verdigris shrink-0"
                      >
                        {getKanjiPlateLabel(project.index)}
                      </span>
                    </div>

                    <p className="text-sm sm:text-base leading-relaxed text-ink-soft">
                      {project.summary}
                    </p>

                    <ul className="space-y-2.5 border-t border-ink/12 pt-4 text-xs sm:text-sm text-ink-muted">
                      {project.architecture.slice(0, 3).map((item, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="font-mono-tabular text-xs text-verdigris pt-0.5 shrink-0">
                            0{i + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4 border-t border-ink/12 pt-4">
                    <p className="font-mono-tabular text-xs text-ink-muted">
                      {project.stack.slice(0, 6).join(' · ')}
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        data-cursor="magnetic"
                        className="inline-flex items-center gap-2 border border-ink px-4 py-2 font-mono-tabular text-xs tracking-[0.12em] text-ink uppercase transition-colors hover:bg-ink hover:text-porcelain min-h-[44px] whitespace-nowrap shrink-0"
                      >
                        <span>Project Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {isSafeExternalUrl(project.liveUrl) && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="magnetic"
                          className="inline-flex items-center gap-1.5 border-b border-verdigris pb-1 font-mono-tabular text-xs tracking-[0.12em] text-verdigris uppercase transition-opacity hover:opacity-75 min-h-[44px] whitespace-nowrap shrink-0"
                        >
                          <span>Live Site</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}

                      {isSafeExternalUrl(project.repoUrl) && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="magnetic"
                          className="inline-flex items-center gap-1.5 border-b border-ink/30 pb-1 font-mono-tabular text-xs tracking-[0.12em] text-ink-soft uppercase transition-colors hover:border-ink hover:text-ink min-h-[44px] whitespace-nowrap shrink-0"
                        >
                          <span>GitHub</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <section aria-label="Commercial experience" className="mt-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-3">
              <p className="font-mono-tabular text-xs tracking-[0.16em] text-verdigris uppercase">
                Commercial Work
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                {COMMERCIAL_EXPERIENCE.company}
              </h2>
              <p className="font-mono-tabular text-xs text-ink-muted">
                {COMMERCIAL_EXPERIENCE.period}
              </p>
              <p className="text-sm leading-relaxed text-ink-soft pt-2">
                {COMMERCIAL_EXPERIENCE.summary}
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-ink/14 border-y border-ink/14">
              {COMMERCIAL_EXPERIENCE.projects.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-12 sm:items-start"
                >
                  <div className="sm:col-span-5 space-y-1">
                    <span className="font-mono-tabular text-xs text-verdigris">
                      {item.index} · {item.role}
                    </span>
                    <h3 className="font-display text-lg font-bold text-ink">{item.title}</h3>
                  </div>

                  <div className="sm:col-span-7 space-y-2">
                    <p className="text-sm leading-relaxed text-ink-soft">{item.summary}</p>
                    <p className="font-mono-tabular text-xs text-ink-muted">
                      {item.scope.join(' · ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
