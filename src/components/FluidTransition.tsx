import React from 'react';
import { PALETTE } from '../styles/palette';

interface FluidTransitionProps {
  active: boolean;
  markerIndex: string;
  markerKanji: string;
  markerTitle: string;
  targetSurfaceBg: string;
  targetLight: boolean;
}

export const FluidTransition: React.FC<FluidTransitionProps> = ({
  active,
  markerIndex,
  markerKanji,
  markerTitle,
  targetSurfaceBg,
  targetLight,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55] flex items-center justify-center transition-[opacity,transform] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-[100ms]"
      style={{
        backgroundColor: targetSurfaceBg,
        color: targetLight ? PALETTE.light.text : PALETTE.dark.text,
        opacity: active ? 0.94 : 0,
        transform: active ? 'translate3d(0, 0, 0)' : 'translate3d(0, 10px, 0)',
      }}
    >
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        <span
          lang="ja"
          className="font-kanji text-5xl sm:text-7xl leading-none select-none opacity-85"
          style={{ color: targetLight ? PALETTE.light.accent : PALETTE.dark.accent }}
        >
          {markerKanji}
        </span>
        <p className="font-mono-tabular text-xs tracking-[0.18em] uppercase opacity-80">
          {markerIndex} · {markerTitle}
        </p>
      </div>
    </div>
  );
};
