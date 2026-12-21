import React, { useEffect, useRef } from 'react';
import { organismPhysics } from '../physics/organismPhysics';

export const TensionAxisCanvas: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(Math.floor(r.width * dpr), 1);
      canvas.height = Math.max(Math.floor(r.height * dpr), 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const strings = [
      { yRatio: 0.25, disp: 0, vel: 0, xRatio: 0.5, color: 'rgba(237, 239, 233, 0.16)' },
      { yRatio: 0.5, disp: 0, vel: 0, xRatio: 0.5, color: 'rgba(131, 178, 164, 0.54)' },
      { yRatio: 0.75, disp: 0, vel: 0, xRatio: 0.5, color: 'rgba(237, 239, 233, 0.16)' },
    ];

    let lastPtrY = -999;

    const unsub = organismPhysics.subscribe((snap) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;

      ctx.clearRect(0, 0, w, h);

      const localX = snap.px - rect.left;
      const localY = snap.py - rect.top;
      const insideX = localX >= 0 && localX <= w;

      for (let i = 0; i < strings.length; i++) {
        const s = strings[i];
        const baseY = h * s.yRatio;

        if (!prefersReducedMotion && insideX) {
          const crossed =
            (lastPtrY < baseY && localY >= baseY) || (lastPtrY > baseY && localY <= baseY);
          const distY = Math.abs(localY - baseY);

          if (crossed) {
            s.vel += Math.max(-28, Math.min(28, (localY - lastPtrY) * 1.3));
            s.xRatio = Math.max(0.12, Math.min(0.88, localX / w));
          } else if (distY < 38) {
            const pull = (1 - distY / 38) * 12;
            s.disp += ((localY > baseY ? pull : -pull) - s.disp) * 0.18;
            s.xRatio += (Math.max(0.12, Math.min(0.88, localX / w)) - s.xRatio) * 0.15;
          }
        }

        if (!prefersReducedMotion) {
          s.vel += snap.scrollVel * (i === 1 ? 0.55 : -0.3);
          const spring = -0.14 * s.disp;
          s.vel = (s.vel + spring) * 0.88;
          s.disp += s.vel;
        } else {
          s.disp = 0;
        }

        const ctrlX = w * s.xRatio;
        const ctrlY = baseY + s.disp;

        ctx.beginPath();
        ctx.moveTo(0, baseY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, w, baseY);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = i === 1 ? 1.25 : 1;
        ctx.stroke();
      }

      lastPtrY = localY;
    });

    return () => {
      ro.disconnect();
      unsub();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
};
