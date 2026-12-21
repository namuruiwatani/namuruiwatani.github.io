import React, { useLayoutEffect, useRef, useState } from 'react';

interface FitLineProps {
  children: React.ReactNode;
  textForMeasure: string;
  textClassName?: string;
  minPx?: number;
  maxPx?: number;
  fillRatio?: number;
  className?: string;
}

export const FitLine: React.FC<FitLineProps> = ({
  children,
  textForMeasure,
  textClassName = '',
  minPx = 22,
  maxPx = 240,
  fillRatio = 0.96,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const probeRef = useRef<HTMLSpanElement | null>(null);
  const visibleRef = useRef<HTMLDivElement | null>(null);
  const [fontSizePx, setFontSizePx] = useState<number>(minPx);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const probe = probeRef.current;
    const visible = visibleRef.current;
    if (!container || !probe || !visible) return;

    let cancelled = false;

    const recalc = () => {
      if (cancelled) return;
      const avail = container.clientWidth;
      if (avail <= 0) return;

      probe.style.fontSize = '100px';
      const refWidth = probe.getBoundingClientRect().width;
      if (refWidth <= 0) return;

      const computed = (avail * fillRatio * 100) / refWidth;
      let next = Math.max(minPx, Math.min(maxPx, Math.floor(computed)));

      visible.style.fontSize = `${next}px`;
      let safety = 0;
      while (visible.scrollWidth > avail && next > 14 && safety < 120) {
        next -= 1;
        visible.style.fontSize = `${next}px`;
        safety += 1;
      }

      setFontSizePx(next);
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(container);

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(recalc);
    }

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [textForMeasure, textClassName, minPx, maxPx, fillRatio]);

  return (
    <div ref={containerRef} className={`relative w-full overflow-hidden py-[0.04em] ${className}`}>
      <span
        ref={probeRef}
        aria-hidden="true"
        className={`pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap select-none leading-[0.94] ${textClassName}`}
      >
        {textForMeasure}
      </span>

      <div
        ref={visibleRef}
        className={`whitespace-nowrap leading-[0.94] ${textClassName}`}
        style={{ fontSize: `${fontSizePx}px` }}
      >
        {children}
      </div>
    </div>
  );
};
