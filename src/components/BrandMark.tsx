import React, { useEffect, useId, useRef, useState } from 'react';
import { organismPhysics } from '../physics/organismPhysics';
import { LOGO_VARIANTS, type LogoVariant } from '../styles/palette';

export type BrandMarkContext =
  | 'opening'
  | 'hero'
  | 'nav'
  | 'footer'
  | 'modal'
  | 'overlay'
  | 'contact';

interface BrandMarkProps {
  size?: number;
  context?: BrandMarkContext;
  interactive?: boolean;
  physicsReactive?: boolean;
  fragmented?: number;
  drawReveal?: boolean;
  className?: string;
  variant?: LogoVariant;
  voidFill?: string;
  ringStroke?: string;
  accentColor?: string;
  innerArcColor?: string;
  starColor?: string;
}

const CONTEXT_CONFIG: Record<
  BrandMarkContext,
  { ringMs: number; arcMs: number; starMs: number; revealOnView: boolean }
> = {
  opening: { ringMs: 1100, arcMs: 1050, starMs: 800, revealOnView: false },
  hero: { ringMs: 900, arcMs: 850, starMs: 650, revealOnView: false },
  nav: { ringMs: 520, arcMs: 540, starMs: 420, revealOnView: false },
  footer: { ringMs: 760, arcMs: 720, starMs: 540, revealOnView: true },
  modal: { ringMs: 460, arcMs: 460, starMs: 360, revealOnView: false },
  overlay: { ringMs: 480, arcMs: 500, starMs: 380, revealOnView: false },
  contact: { ringMs: 780, arcMs: 760, starMs: 560, revealOnView: true },
};

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 160,
  context = 'hero',
  interactive = true,
  physicsReactive = true,
  fragmented = 0,
  drawReveal,
  className = '',
  variant = 'dark',
  voidFill,
  ringStroke,
  accentColor,
  innerArcColor,
  starColor,
}) => {
  const palette = LOGO_VARIANTS[variant];
  const resolvedVoid = voidFill ?? palette.voidFill;
  const resolvedRing = ringStroke ?? palette.ringStroke;
  const resolvedOuterArc = accentColor ?? palette.outerArcColor;
  const resolvedInnerArc = innerArcColor ?? palette.innerArcColor;
  const resolvedStar = starColor ?? palette.starColor;

  const timing = CONTEXT_CONFIG[context];
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const outerArcRef = useRef<SVGCircleElement | null>(null);
  const innerArcRef = useRef<SVGCircleElement | null>(null);
  const starRef = useRef<SVGGElement | null>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);

  const [hovered, setHovered] = useState(false);
  const [revealed, setRevealed] = useState(!timing.revealOnView);
  const [introDone, setIntroDone] = useState(false);

  const shouldDraw = drawReveal ?? true;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setRevealed(true);
      setIntroDone(true);
      return;
    }

    if (!timing.revealOnView) {
      setRevealed(true);
      const timer = window.setTimeout(() => setIntroDone(true), timing.arcMs + 60);
      return () => window.clearTimeout(timer);
    }

    const el = svgRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      setIntroDone(true);
      return;
    }

    let settleTimer: number | null = null;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          settleTimer = window.setTimeout(() => setIntroDone(true), timing.arcMs + 60);
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);

    return () => {
      obs.disconnect();
      if (settleTimer !== null) window.clearTimeout(settleTimer);
    };
  }, [timing.revealOnView, timing.arcMs]);

  useEffect(() => {
    if (!physicsReactive) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cwAngle = 0;
    let ccwAngle = 0;
    let prevTime = organismPhysics.getSnapshot().time;
    let smoothHover = hovered ? 1 : 0;

    const unsub = organismPhysics.subscribe((snap) => {
      const dt = Math.max(0, Math.min(snap.time - prevTime, 0.05));
      prevTime = snap.time;

      smoothHover += ((hovered ? 1 : 0) - smoothHover) * Math.min(1, dt * 8);
      const motionImpulse =
        snap.energy * 3.8 + Math.abs(snap.scrollVel) * 1.4 + smoothHover * 1.65;

      if (motionImpulse > 0.015) {
        cwAngle = (cwAngle + dt * 26 * motionImpulse) % 360;
        ccwAngle = (ccwAngle - dt * 38 * motionImpulse) % 360;

        if (outerArcRef.current && introDone) {
          outerArcRef.current.style.transform = `rotate(${cwAngle.toFixed(2)}deg)`;
        }
        if (innerArcRef.current && introDone) {
          innerArcRef.current.style.transform = `rotate(${ccwAngle.toFixed(2)}deg)`;
        }
      }

      if (starRef.current && introDone) {
        const shiftX = snap.nx * (hovered ? 4.2 : 2.0);
        const shiftY = -snap.ny * (hovered ? 4.2 : 2.0);
        const fragScale = 1.3 + fragmented * 0.14;
        starRef.current.style.transform = `translate(${(80 + shiftX).toFixed(2)}px, ${(80 + shiftY).toFixed(2)}px) scale(${fragScale.toFixed(3)})`;
      }

      if (dispRef.current) {
        const scaleVal = snap.energy * 8 + fragmented * 12 + smoothHover * 3.5;
        dispRef.current.setAttribute('scale', scaleVal < 0.08 ? '0' : scaleVal.toFixed(2));
      }
    });

    return unsub;
  }, [physicsReactive, hovered, fragmented, introDone]);

  const splitOffset = fragmented * 11;
  const needsFilter = physicsReactive || fragmented > 0.02;
  const easeOut = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const shouldAnimateEntrance = shouldDraw && revealed && !introDone;

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label="Namuru Iwatani emblem"
      onPointerEnter={() => {
        if (interactive) {
          setHovered(true);
          if (physicsReactive) {
            organismPhysics.injectImpulse(0.32);
          }
        }
      }}
      onPointerLeave={() => {
        if (interactive) setHovered(false);
      }}
      className={`select-none overflow-visible ${className}`}
    >
      {needsFilter && (
        <defs>
          <filter id={`flat-warp-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.032"
              numOctaves="2"
              seed="5"
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      )}

      <g filter={needsFilter ? `url(#flat-warp-${uid})` : undefined}>
        <circle
          cx="80"
          cy="80"
          r={64 + splitOffset * 0.8}
          fill="none"
          stroke={resolvedRing}
          strokeWidth="1.2"
          strokeDasharray={shouldDraw ? '402' : undefined}
          style={
            shouldAnimateEntrance
              ? { animation: `svgDraw ${timing.ringMs}ms ${easeOut} both` }
              : !revealed && shouldDraw
                ? { strokeDashoffset: 402 }
                : undefined
          }
        />
        <circle
          cx="80"
          cy="80"
          r={50 - splitOffset * 0.45}
          fill="none"
          stroke={resolvedRing}
          strokeWidth="1"
          opacity={revealed ? '0.7' : '0.15'}
          strokeDasharray={shouldDraw ? '314' : undefined}
          style={
            shouldAnimateEntrance
              ? { animation: `brandRingDrawInner ${timing.ringMs}ms ${easeOut} 80ms both` }
              : !revealed && shouldDraw
                ? { strokeDashoffset: 314 }
                : undefined
          }
        />

        <circle
          ref={outerArcRef}
          cx="80"
          cy="80"
          r={64 + splitOffset * 0.8}
          fill="none"
          stroke={resolvedOuterArc}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="97 305"
          strokeDashoffset="-36"
          className={!physicsReactive ? 'brand-arc-outer' : undefined}
          style={{
            transformOrigin: '80px 80px',
            ...(shouldAnimateEntrance
              ? { animation: `brandArcOuterSettle ${timing.arcMs}ms ${easeOut} 60ms both` }
              : !revealed && shouldDraw
                ? { opacity: 0 }
                : hovered && !physicsReactive
                  ? { transform: 'rotate(42deg)', transition: `transform 520ms ${easeOut}` }
                  : !physicsReactive
                    ? { transition: `transform 520ms ${easeOut}` }
                    : undefined),
          }}
        />

        <circle
          ref={innerArcRef}
          cx="80"
          cy="80"
          r={50 - splitOffset * 0.45}
          fill="none"
          stroke={resolvedInnerArc}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="53 261"
          strokeDashoffset="-145"
          opacity="0.88"
          className={!physicsReactive ? 'brand-arc-inner' : undefined}
          style={{
            transformOrigin: '80px 80px',
            ...(shouldAnimateEntrance
              ? { animation: `brandArcInnerSettle ${timing.arcMs}ms ${easeOut} 110ms both` }
              : !revealed && shouldDraw
                ? { opacity: 0 }
                : hovered && !physicsReactive
                  ? { transform: 'rotate(-58deg)', transition: `transform 520ms ${easeOut}` }
                  : !physicsReactive
                    ? { transition: `transform 520ms ${easeOut}` }
                    : undefined),
          }}
        />

        <g
          ref={starRef}
          style={{
            transform: 'translate(80px, 80px) scale(1.3)',
            transformOrigin: '0 0',
            ...(shouldAnimateEntrance
              ? { animation: `brandStarSettle ${timing.starMs}ms ${easeOut} 140ms both` }
              : !revealed && shouldDraw
                ? { opacity: 0 }
                : undefined),
          }}
        >
          {fragmented > 0.02 ? (
            <>
              <path
                d={`M0,${-18 - splitOffset} l5,13 -5,5 -5,-5 z`}
                fill={resolvedStar}
              />
              <path
                d={`M${18 + splitOffset},0 l-13,5 -5,-5 5,-5 z`}
                fill={resolvedStar}
              />
              <path
                d={`M0,${18 + splitOffset} l-5,-13 5,-5 5,5 z`}
                fill={resolvedStar}
              />
              <path
                d={`M${-18 - splitOffset},0 l13,-5 5,5 -5,5 z`}
                fill={resolvedStar}
              />
              <circle r="2.2" fill={resolvedVoid} />
            </>
          ) : (
            <>
              <path
                d="M0,-18 l5,13 13,5 -13,5 -5,13 -5,-13 -13,-5 13,-5 z"
                fill={resolvedStar}
              />
              <circle r="2.2" fill={resolvedVoid} />
            </>
          )}
        </g>
      </g>
    </svg>
  );
};
