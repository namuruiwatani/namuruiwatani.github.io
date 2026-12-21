import React from 'react';
import { FIVE_CHARACTERS, IDENTITY, type KanjiMotif } from '../data/universeData';
import studioImg from '../assets/images/about_studio_architectural_1797438410128.jpg';

interface AboutViewProps {
  activeKanji: KanjiMotif['id'] | null;
  onSelectKanji: (id: KanjiMotif['id']) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ activeKanji, onSelectKanji }) => {
  const currentMotif = FIVE_CHARACTERS.find((c) => c.id === activeKanji) || FIVE_CHARACTERS[0];

  return (
    <div className="relative z-10 min-h-screen overflow-x-clip bg-graphite text-paper-white px-4 pt-24 pb-24 sm:px-8 sm:pt-32 sm:pb-28 lg:px-12 lg:pr-24">
      <div className="container-editorial">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-3 flex flex-row lg:flex-col justify-between items-start gap-6 border-b border-paper-white/12 pb-6 lg:border-b-0 lg:border-r lg:border-paper-white/12 lg:pr-8 lg:pb-0">
            <div className="space-y-2">
              <p className="font-mono-tabular text-xs tracking-[0.16em] text-celadon uppercase">
                02 · About
              </p>
              <p className="font-mono-tabular text-xs text-stone">
                {IDENTITY.locationNote}
              </p>
            </div>

            <span
              aria-hidden="true"
              lang="ja"
              className="writing-vertical font-kanji text-2xl sm:text-3xl tracking-[0.26em] text-paper-white/90 select-none"
            >
              岩谷 奈夢瑠
            </span>
          </aside>

          <div className="lg:col-span-9 space-y-10">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
              <div className="md:col-span-7 space-y-5">
                <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-paper-white">
                  A little about what I do.
                </h1>
                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-stone">

                  I'm a developer who enjoys making things work well, not just technically, but as a whole. I like understanding how things fit together, finding simple solutions to complicated problems, and paying attention to the details that make a difference.
                </p>
                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-stone">
                  I've had the opportunity to work with different teams and contribute to projects across web development, from building interfaces to working with backend systems and integrations.
                </p>
                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-stone">
                  I'm still learning, always exploring, and trying to get a little better with every project. I believe good work speaks for itself, and I'd rather let what I build do the talking.
                </p>
              </div>

              <div className="md:col-span-5">
                <figure className="space-y-3">
                  <div className="overflow-hidden bg-indigo-slate">
                    <img
                      src={studioImg}
                      alt="Concrete architectural studio interior lit by natural daylight across slate and celadon-toned surfaces"
                      width={896}
                      height={1200}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] md:aspect-[4/5] w-full object-cover"
                    />
                  </div>
                  <figcaption className="font-mono-tabular text-xs text-stone">
                    Studio light study — architectural concrete and natural daylight.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>

        <section
          aria-label="Areas of technical focus"
          className="mt-24 border-t border-paper-white/14 pt-12"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-5">
              <div className="space-y-2">
                <p className="font-mono-tabular text-xs tracking-[0.16em] text-celadon uppercase">
                  Focus Areas
                </p>
                <p className="text-xs leading-relaxed text-stone">
                  Five areas of engineering work indexed by the characters of{' '}
                  <span lang="ja">奈夢瑠 岩谷</span>.
                </p>
              </div>

              <div className="divide-y divide-paper-white/10 border-y border-paper-white/10">
                {FIVE_CHARACTERS.map((char) => {
                  const active = currentMotif.id === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectKanji(char.id)}
                      data-cursor="magnetic"
                      className={`group flex w-full items-center justify-between gap-4 py-3 text-left transition-colors min-h-[48px] ${active ? 'text-celadon' : 'text-stone hover:text-paper-white'
                        }`}
                    >
                      <span className="flex items-baseline gap-4 shrink-0">
                        <span lang="ja" className="font-kanji text-2xl leading-none">
                          {char.kanji}
                        </span>
                        <span className="font-mono-tabular text-xs tracking-[0.14em] uppercase">
                          {char.romaji}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono-tabular text-xs truncate text-right">
                        <span className="truncate">{char.title}</span>
                        {active && (
                          <span
                            aria-hidden="true"
                            className="inline-block h-1.5 w-1.5 rounded-full bg-celadon shrink-0"
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 gap-8 sm:grid-cols-12 sm:items-center lg:pl-8">
              <div className="sm:col-span-5 flex items-center justify-start sm:justify-center">
                <span
                  aria-hidden="true"
                  lang="ja"
                  className="font-kanji text-[8.5rem] sm:text-[10.5rem] leading-none text-paper-white select-none"
                >
                  {currentMotif.kanji}
                </span>
              </div>

              <div className="sm:col-span-7 space-y-4">
                <p className="font-mono-tabular text-xs tracking-[0.16em] text-celadon uppercase">
                  {currentMotif.romaji} · {currentMotif.theme}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-paper-white">
                  {currentMotif.title}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-stone">
                  {currentMotif.interpretation}
                </p>
                <p className="border-t border-paper-white/12 pt-3 font-mono-tabular text-xs text-paper-white/80">
                  Stack: {currentMotif.engineeringParallel}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
