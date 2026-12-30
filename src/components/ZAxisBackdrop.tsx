'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';

interface ZAxisBackdropProps {
  progress: MotionValue<number>;
}

const FRAME_INDICES = [0, 1, 2, 3, 4];

function CorridorFrame({
  index,
  progress,
}: {
  index: number;
  progress: MotionValue<number>;
}) {
  const total = FRAME_INDICES.length;
  // Cycle frames smoothly forward along the Z-axis as progress advances 0 -> 1
  const rawPhase = useTransform(progress, (v) => {
    const cycles = v * 2.2 + index / total;
    return cycles - Math.floor(cycles);
  });

  const z = useTransform(rawPhase, [0, 1], [-1200, 400]);
  const scale = useTransform(rawPhase, [0, 1], [0.32, 1.38]);
  const opacity = useTransform(rawPhase, [0, 0.14, 0.72, 0.92, 1], [0, 0.55, 0.55, 0.18, 0]);

  return (
    <motion.div
      style={{
        z,
        scale,
        opacity,
      }}
      className="absolute inset-0 m-auto w-[78vw] h-[72vh] max-w-[1200px] max-h-[760px] rounded-2xl border border-zinc-200/75 pointer-events-none"
    >
      {/* Subtle Kreanata yellow '+' corner ticks */}
      <span className="absolute -top-[5px] -left-[5px] w-[9px] h-[9px] flex items-center justify-center">
        <span className="absolute w-full h-[1.5px] bg-[#ffe600]" />
        <span className="absolute h-full w-[1.5px] bg-[#ffe600]" />
      </span>
      <span className="absolute -top-[5px] -right-[5px] w-[9px] h-[9px] flex items-center justify-center">
        <span className="absolute w-full h-[1.5px] bg-[#ffe600]" />
        <span className="absolute h-full w-[1.5px] bg-[#ffe600]" />
      </span>
      <span className="absolute -bottom-[5px] -left-[5px] w-[9px] h-[9px] flex items-center justify-center">
        <span className="absolute w-full h-[1.5px] bg-[#ffe600]" />
        <span className="absolute h-full w-[1.5px] bg-[#ffe600]" />
      </span>
      <span className="absolute -bottom-[5px] -right-[5px] w-[9px] h-[9px] flex items-center justify-center">
        <span className="absolute w-full h-[1.5px] bg-[#ffe600]" />
        <span className="absolute h-full w-[1.5px] bg-[#ffe600]" />
      </span>
    </motion.div>
  );
}

export default function ZAxisBackdrop({ progress }: ZAxisBackdropProps) {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-white"
      aria-hidden="true"
    >
      {/* Vanishing-point architectural perspective rays */}
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        className="w-full h-full opacity-65"
      >
        <g stroke="#e4e4e7" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <line x1="500" y1="300" x2="0" y2="0" />
          <line x1="500" y1="300" x2="500" y2="0" />
          <line x1="500" y1="300" x2="1000" y2="0" />
          <line x1="500" y1="300" x2="1000" y2="300" />
          <line x1="500" y1="300" x2="1000" y2="600" />
          <line x1="500" y1="300" x2="500" y2="600" />
          <line x1="500" y1="300" x2="0" y2="600" />
          <line x1="500" y1="300" x2="0" y2="300" />
        </g>
        {/* Central depth crosshair */}
        <g stroke="#d4d4d8" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <line x1="490" y1="300" x2="510" y2="300" />
          <line x1="500" y1="290" x2="500" y2="310" />
        </g>
      </svg>

      {/* Concentric gliding Z-frames */}
      <div className="absolute inset-0 perspective-stage">
        <div className="relative w-full h-full preserve-3d">
          {FRAME_INDICES.map((idx) => (
            <CorridorFrame key={idx} index={idx} progress={progress} />
          ))}
        </div>
      </div>
    </div>
  );
}
