import React, { useEffect, useRef, useState } from 'react';
import { PALETTE } from '../styles/palette';

interface CustomCursorProps {
  lightSurface?: boolean;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({ lightSurface = false }) => {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<'default' | 'magnetic' | 'view'>('default');
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<'default' | 'magnetic' | 'view'>('default');

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let curX = targetX;
    let curY = targetY;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const targetEl =
        e.target instanceof Element
          ? e.target
          : e.target instanceof Node
            ? e.target.parentElement
            : null;
      const el = targetEl?.closest('[data-cursor]') ?? null;
      const cursorType = el?.getAttribute('data-cursor');
      let nextMode: 'default' | 'magnetic' | 'view' = 'default';
      if (cursorType === 'view') {
        nextMode = 'view';
      } else if (cursorType === 'magnetic' || targetEl?.closest('a,button,[role="button"]')) {
        nextMode = 'magnetic';
      }
      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
    };

    const tick = () => {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      const m = modeRef.current;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) scale(${
          m === 'view' ? 1.85 : m === 'magnetic' ? 1.4 : 1
        })`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const activeBorder = lightSurface
    ? 'rgba(36, 89, 79, 0.92)'
    : 'rgba(131, 178, 164, 0.92)';
  const idleBorder = lightSurface
    ? 'rgba(20, 25, 35, 0.40)'
    : 'rgba(237, 239, 233, 0.40)';

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[90] h-8 w-8 rounded-full border transition-[border-color] duration-150 will-change-transform flex items-center justify-center"
        style={{
          borderColor: mode !== 'default' ? activeBorder : idleBorder,
        }}
      >
        {mode === 'view' && (
          <span
            className="font-mono-tabular text-[9px] font-medium tracking-[0.12em] uppercase"
            style={{ color: lightSurface ? PALETTE.light.accent : PALETTE.dark.accent }}
          >
            Open
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[90] h-1.5 w-1.5 rounded-full will-change-transform"
        style={{ backgroundColor: lightSurface ? PALETTE.light.accent : PALETTE.dark.accent }}
      />
    </>
  );
};
