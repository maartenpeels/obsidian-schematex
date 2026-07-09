export interface Transform {
  x: number;
  y: number;
  scale: number;
}

export const IDENTITY: Transform = Object.freeze({ x: 0, y: 0, scale: 1 });

export function translate(t: Transform, dx: number, dy: number): Transform {
  return { x: t.x + dx, y: t.y + dy, scale: t.scale };
}

export function zoomAt(
  t: Transform,
  origin: { x: number; y: number },
  factor: number,
  min: number,
  max: number,
): Transform {
  const nextScale = clamp(t.scale * factor, min, max);
  if (nextScale === t.scale) return t;
  const ratio = nextScale / t.scale;
  return {
    x: origin.x - (origin.x - t.x) * ratio,
    y: origin.y - (origin.y - t.y) * ratio,
    scale: nextScale,
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
