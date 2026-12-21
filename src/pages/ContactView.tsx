import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { FitLine } from '../components/FitLine';
import { IDENTITY } from '../data/universeData';

export const ContactView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between overflow-x-clip bg-alabaster text-ink px-4 pt-24 pb-16 sm:px-8 sm:pt-32 lg:px-12 lg:pr-24">
      <div className="container-editorial flex-1 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <p className="font-mono-tabular text-xs tracking-[0.16em] text-verdigris uppercase">
            03 · Contact · <span lang="ja">連絡先</span>
          </p>
          <span className="font-mono-tabular text-xs text-ink-muted">
            Remote · Open to Work
          </span>
        </div>

        <div className="my-auto py-12 space-y-12">
          <div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink">
              Let’s Talk
            </h1>
            <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-ink-soft">
              Reach out by email for full-stack, backend, or frontend roles, freelance web work, or
              technical collaboration.
            </p>

            <a
              href={`mailto:${IDENTITY.email}`}
              data-cursor="magnetic"
              className="mt-6 block hover:text-verdigris transition-colors"
            >
              <FitLine
                textForMeasure={IDENTITY.email}
                textClassName="font-display font-extrabold tracking-[-0.025em]"
                minPx={18}
                maxPx={82}
                fillRatio={0.96}
              >
                <span>{IDENTITY.email}</span>
              </FitLine>
            </a>

            <div className="mt-6 flex items-center gap-4">
              <button
                type="button"
                onClick={handleCopy}
                data-cursor="magnetic"
                className="inline-flex items-center gap-2 border border-ink/28 px-4 py-2 font-mono-tabular text-xs tracking-[0.12em] text-ink uppercase transition-colors hover:border-verdigris hover:text-verdigris min-h-[44px]"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-verdigris" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{copied ? 'Email Copied' : 'Copy Email'}</span>
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? `${IDENTITY.email} copied to clipboard.` : ''}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 border-t border-ink/16 pt-10 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8 flex flex-wrap gap-x-12 gap-y-6">
              <a
                href={IDENTITY.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="magnetic"
                className="group inline-flex items-baseline gap-3 border-b border-ink/20 pb-2 hover:border-verdigris transition-colors min-h-[44px]"
              >
                <span className="font-mono-tabular text-xs text-ink-muted uppercase">
                  GitHub ·
                </span>
                <span className="font-display text-lg sm:text-xl font-bold text-ink group-hover:text-verdigris transition-colors break-words">
                  github.com/{IDENTITY.githubHandle}
                </span>
                <ArrowUpRight className="h-4 w-4 text-verdigris shrink-0" aria-hidden="true" />
              </a>

              <a
                href={IDENTITY.blogUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="magnetic"
                className="group inline-flex items-baseline gap-3 border-b border-ink/20 pb-2 hover:border-verdigris transition-colors min-h-[44px]"
              >
                <span className="font-mono-tabular text-xs text-ink-muted uppercase">
                  Blog ·
                </span>
                <span className="font-display text-lg sm:text-xl font-bold text-ink group-hover:text-verdigris transition-colors break-words">
                  /namu
                </span>
                <ArrowUpRight className="h-4 w-4 text-verdigris shrink-0" aria-hidden="true" />
              </a>
            </div>

            <div className="md:col-span-4 flex items-center justify-start md:justify-end">
              <BrandMark
                size={104}
                context="contact"
                interactive
                physicsReactive={false}
                variant="alabaster"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/16 pt-5 font-mono-tabular text-xs text-ink-muted">
          <span>Namuru Iwatani · Software Developer</span>
          <span>Full-Stack, Backend & Frontend Engineering</span>
        </div>
      </div>
    </div>
  );
};
