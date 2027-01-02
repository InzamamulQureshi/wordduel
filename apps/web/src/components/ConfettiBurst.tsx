import { useMemo } from 'react';
import { createPortal } from 'react-dom';

interface ConfettiPiece {
  id: number;
  left: number;
  size: number;
  height: number;
  color: string;
  dx: number;
  rot: number;
  delay: number;
  duration: number;
}

interface ConfettiBurstProps {
  active: boolean;
}

const COLORS = [
  'var(--md-primary)',
  'var(--md-tertiary)',
  'var(--wd-warn)',
  'var(--wd-go)',
  '#ffffff',
];

export function ConfettiBurst({ active }: ConfettiBurstProps) {
  const pieces = useMemo<ConfettiPiece[]>(() => {
    if (!active) return [];
    return Array.from({ length: 34 }, (_, i) => ({
      id: i,
      left: (i * 2.95 + ((i * 17) % 7)) % 100,
      size: 6 + (i % 5),
      height: 10 + (i % 4) * 3,
      color: COLORS[i % COLORS.length] ?? 'var(--md-primary)',
      dx: (i % 2 === 0 ? 1 : -1) * (24 + ((i * 19) % 70)),
      rot: (i % 2 === 0 ? 1 : -1) * (360 + ((i * 47) % 360)),
      delay: (i % 10) * 0.045,
      duration: 2.1 + (i % 6) * 0.22,
    }));
  }, [active]);

  if (!active) return null;

  return createPortal(
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="wd-confetti-piece"
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.height}px`,
              backgroundColor: p.color,
              '--dx': `${p.dx}px`,
              '--rot': `${p.rot}deg`,
              '--delay': `${p.delay}s`,
              '--dur': `${p.duration}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>,
    document.body,
  );
}
