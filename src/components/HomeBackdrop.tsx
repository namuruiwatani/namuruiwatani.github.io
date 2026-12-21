import React, { useEffect, useRef, useState } from 'react';
import { organismPhysics } from '../physics/organismPhysics';
import desktopArchWebp from '../assets/images/home_arch_desktop_1797440824650.webp';
import desktopArchJpg from '../assets/images/home_arch_desktop_1797440824650.jpg';
import mobileArchWebp from '../assets/images/home_arch_mobile_1797440825250.webp';
import mobileArchJpg from '../assets/images/home_arch_mobile_1797440825250.jpg';

export const HomeBackdrop: React.FC = () => {
  const desktopPlateRef = useRef<HTMLDivElement | null>(null);
  const mobilePlateRef = useRef<HTMLDivElement | null>(null);
  const [desktopErr, setDesktopErr] = useState(false);
  const [mobileErr, setMobileErr] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    return organismPhysics.subscribe((snap) => {
      const tx = -snap.nx * 10;
      const ty = -snap.ny * 7 + snap.scrollProgress * 32;

      if (desktopPlateRef.current) {
        desktopPlateRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(1.045)`;
      }
      if (mobilePlateRef.current) {
        const mTy = snap.scrollProgress * 20;
        mobilePlateRef.current.style.transform = `translate3d(0, ${mTy.toFixed(1)}px, 0) scale(1.03)`;
      }
    });
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none bg-indigo-slate"
    >
      <div className="hidden md:block absolute inset-0">
        <div
          ref={desktopPlateRef}
          className="absolute inset-y-0 right-0 left-[20%] will-change-transform"
          style={{ transform: 'translate3d(0, 0, 0) scale(1.045)' }}
        >
          {!desktopErr ? (
            <picture>
              <source srcSet={desktopArchWebp} type="image/webp" />
              <img
                src={desktopArchJpg}
                alt=""
                width={1376}
                height={768}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setDesktopErr(true)}
                className="h-full w-full object-cover object-[72%_48%] opacity-[0.58]"
              />
            </picture>
          ) : (
            <div className="h-full w-full bg-[radial-gradient(ellipse_at_74%_42%,rgba(131,178,164,0.14),rgba(15,20,29,0.94)_68%)]" />
          )}
        </div>

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #0F141D 0%, rgba(15,20,29,0.92) 28%, rgba(15,20,29,0.52) 60%, rgba(15,20,29,0.34) 84%, rgba(15,20,29,0.72) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(15,20,29,0.74) 0%, rgba(15,20,29,0.16) 36%, rgba(15,20,29,0.28) 72%, #0F141D 100%)',
          }}
        />

        <div className="absolute inset-y-0 left-[22%] w-px bg-paper-white/[0.06]" />
        <div className="absolute inset-y-0 right-[14%] w-px bg-paper-white/[0.06]" />
        <div className="absolute inset-x-0 top-[24%] h-px bg-paper-white/[0.04]" />
      </div>

      <div className="block md:hidden absolute inset-0">
        <div
          ref={mobilePlateRef}
          className="absolute inset-0 will-change-transform"
          style={{ transform: 'translate3d(0, 0, 0) scale(1.03)' }}
        >
          {!mobileErr ? (
            <picture>
              <source srcSet={mobileArchWebp} type="image/webp" />
              <img
                src={mobileArchJpg}
                alt=""
                width={896}
                height={1200}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setMobileErr(true)}
                className="h-full w-full object-cover object-[56%_38%] opacity-[0.52]"
              />
            </picture>
          ) : (
            <div className="h-full w-full bg-[radial-gradient(circle_at_60%_38%,rgba(131,178,164,0.15),#0F141D_72%)]" />
          )}
        </div>

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(15,20,29,0.92) 0%, rgba(15,20,29,0.44) 40%, rgba(15,20,29,0.68) 72%, #0F141D 100%)',
          }}
        />
        <div className="absolute inset-y-0 left-5 w-px bg-paper-white/[0.06]" />
      </div>
    </div>
  );
};
