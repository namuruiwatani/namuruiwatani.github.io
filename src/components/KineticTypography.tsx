import React, { useEffect, useId, useRef } from 'react';
import { organismPhysics } from '../physics/organismPhysics';
import { PALETTE } from '../styles/palette';
import { FitLine } from './FitLine';

export const PhysicsFluidText: React.FC<{
  text: string;
  className?: string;
  sensitivity?: number;
  accentColor?: string;
}> = ({ text, className = '', sensitivity = 1, accentColor = PALETTE.dark.accent }) => {
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = wrapRef.current;
    if (prefersReducedMotion || !root) return;

    const spans = Array.from(root.querySelectorAll<HTMLSpanElement>('[data-pchar]'));
    const rects: Array<{ cx: number; cy: number }> = [];

    const measure = () => {
      rects.length = 0;
      for (const s of spans) {
        const r = s.getBoundingClientRect();
        rects.push({ cx: r.left + r.width / 2, cy: r.top + r.height / 2 });
      }
    };

    measure();
    const rafMeasure = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(root);

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(measure);
    }

    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });

    const unsub = organismPhysics.subscribe((snap) => {
      const radius = 210;
      const scrollShear = Math.max(-8, Math.min(8, snap.scrollVel * 4.5));

      for (let i = 0; i < spans.length; i++) {
        const el = spans[i];
        const c = rects[i];
        if (!el || !c) continue;

        const dx = c.cx - snap.px;
        const dy = c.cy - snap.py;
        const dist = Math.hypot(dx, dy);

        let tx = 0;
        let ty = 0;
        let sx = 1;
        let skew = scrollShear * 0.4;

        if (dist < radius && dist > 0.5) {
          const k = Math.pow(1 - dist / radius, 1.7) * sensitivity;
          const impulse = 1 + snap.energy * 1.4;
          tx = (dx / dist) * k * 20 * impulse + snap.vx * k * 3.5;
          ty = (dy / dist) * k * 14 * impulse - snap.vy * k * 3.5;
          sx = 1 + k * 0.16 * (1 + snap.speed * 0.2);
          skew += snap.vx * k * 6;
          el.style.color = k > 0.38 ? accentColor : '';
        } else {
          el.style.color = '';
        }

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scaleX(${sx.toFixed(3)}) skewX(${skew.toFixed(1)}deg)`;
      }
    });

    return () => {
      cancelAnimationFrame(rafMeasure);
      ro.disconnect();
      unsub();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
    };
  }, [text, sensitivity, accentColor]);

  return (
    <span ref={wrapRef} className={`inline-block ${className}`}>
      {text.split('').map((ch, idx) => (
        <span
          key={idx}
          data-pchar=""
          className="inline-block will-change-transform transition-[color] duration-150"
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );
};

export const WavePathTypography: React.FC<{
  text?: string;
  className?: string;
}> = ({
  text = 'NAMURU IWATANI · BUILDING FOR THE WEB · CODE & CRAFT · LOGIC & DESIGN · DIGITAL EXPERIENCES · CREATIVE TECHNOLOGY · INTERACTION · EXPERIMENTATION · CONTINUOUS LEARNING · ',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const pathRef = useRef<SVGPathElement | null>(null);
  const textPathRef = useRef<SVGTextPathElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    return organismPhysics.subscribe((snap) => {
      const amp = 28 + snap.energy * 34 + Math.abs(snap.scrollVel) * 14;
      const shift = Math.sin(snap.time * 0.9) * 16 + snap.nx * 24;
      if (pathRef.current) {
        pathRef.current.setAttribute(
          'd',
          `M -40 70 Q 260 ${70 - amp + shift}, 540 70 T 1120 ${70 + amp * 0.4} T 1640 70`,
        );
      }
      if (textPathRef.current) {
        const offset = ((snap.time * 22 + snap.scrollProgress * 260) % 400) - 200;
        textPathRef.current.setAttribute('startOffset', `${offset.toFixed(1)}px`);
      }
    });
  }, []);

  return (
    <svg
      viewBox="0 0 1500 140"
      aria-hidden="true"
      className={`w-full overflow-visible select-none ${className}`}
    >
      <defs>
        <path
          ref={pathRef}
          id={`wave-path-${uid}`}
          d="M -40 70 Q 260 35, 540 70 T 1120 90 T 1640 70"
        />
      </defs>
      <text
        fill="rgba(237, 239, 233, 0.72)"
        fontSize="17"
        letterSpacing="0.22em"
        className="font-mono-tabular uppercase"
      >
        <textPath ref={textPathRef} href={`#wave-path-${uid}`} startOffset="0px">
          {text + text}
        </textPath>
      </text>
    </svg>
  );
};

export const FluidTextAperture: React.FC<{
  headline: string;
  imageSrc: string;
}> = ({ headline, imageSrc }) => {
  const textRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    return organismPhysics.subscribe((snap) => {
      if (!textRef.current) return;
      const px = 50 + snap.nx * 8;
      const py = 20 + snap.scrollProgress * 60 + snap.ny * 6;
      textRef.current.style.backgroundPosition = `${px.toFixed(1)}% ${py.toFixed(1)}%`;
    });
  }, []);

  return (
    <div className="relative overflow-hidden py-8 sm:py-14">
      <FitLine
        textForMeasure={headline}
        textClassName="font-kanji font-bold leading-[1.06] tracking-[0.04em]"
        minPx={32}
        maxPx={208}
        fillRatio={0.96}
      >
        <div
          ref={textRef}
          lang="ja"
          className="text-transparent bg-clip-text select-none"
          style={{
            backgroundImage: `linear-gradient(135deg, rgba(131,178,164,0.34), rgba(237,239,233,0.22)), url(${imageSrc})`,
            backgroundSize: 'cover',
            backgroundPosition: '50% 50%',
            WebkitBackgroundClip: 'text',
          }}
        >
          {headline}
        </div>
      </FitLine>
    </div>
  );
};
