import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BrandMark } from './BrandMark';
import { scrollLock } from '../utils/scrollLock';

interface OpeningSequenceProps {
  onComplete: () => void;
}

export const OpeningSequence: React.FC<OpeningSequenceProps> = ({ onComplete }) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLDivElement | null>(null);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    scrollLock.acquire('opening-sequence');
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setExiting(true);
          gsap.to(wrapRef.current, {
            clipPath: 'inset(0% 0% 100% 0%)',
            duration: 0.65,
            ease: 'power4.inOut',
            onComplete,
          });
        },
      });

      tl.fromTo(
        nameRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
        0.3,
      ).to({}, { duration: 0.7 });
    }, wrapRef);

    return () => {
      ctx.revert();
      scrollLock.release('opening-sequence');
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    if (wrapRef.current) {
      gsap.killTweensOf(wrapRef.current);
      gsap.to(wrapRef.current, {
        opacity: 0,
        duration: 0.22,
        ease: 'power2.out',
        onComplete,
      });
    } else {
      onComplete();
    }
  };

  return (
    <div
      ref={wrapRef}
      role="region"
      aria-label="Opening Signature"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-[70] flex flex-col justify-between bg-sumi px-5 py-6 text-paper-white sm:px-12 sm:py-10"
    >
      <div className="flex items-center justify-between font-mono-tabular text-xs tracking-[0.16em] text-stone uppercase">
        <span>NAMURU IWATANI</span>
        <span lang="ja" className="font-kanji tracking-[0.2em]">
          流動する宇宙
        </span>
      </div>

      <div className="my-auto flex flex-col items-center justify-center text-center">
        <BrandMark size={120} context="opening" variant="void" interactive={false} physicsReactive={false} drawReveal />
        <div
          ref={nameRef}
          className="mt-8 font-display text-xl sm:text-3xl font-bold tracking-[0.18em] text-paper-white"
        >
          NAMURU IWATANI
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-paper-white/12 pt-5">
        <span className="font-mono-tabular text-xs tracking-[0.12em] text-stone uppercase">
          Software Developer
        </span>
        <button
          type="button"
          onClick={handleSkip}
          className="border border-paper-white/24 px-4 py-2 font-mono-tabular text-xs tracking-[0.14em] text-paper-white uppercase transition-colors hover:border-celadon hover:text-celadon min-h-[44px]"
        >
          Skip
        </button>
      </div>
    </div>
  );
};
