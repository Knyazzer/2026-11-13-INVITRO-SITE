import type {Point} from './hero-launch';

// Cross the contacted surface: side wall on wide screens, top on phones.
// Advance one radius inside along the original diagonal before disappearing.
export function cabinetEntry(from: Point, rim: Point, radius: number, t: number, axis:'x'|'y') {
  const dx = rim.x - from.x;
  const dy = rim.y - from.y;
  const delta = axis==='x'?dx:dy;
  const direction = Math.sign(delta) || 1;
  const extend = (radius + 1) / Math.max(1, Math.abs(delta));
  const u = t * (1 + extend);
  const x = from.x + dx * u;
  const y = from.y + dy * u;
  const crossed = axis==='x'?x-rim.x:y-rim.y;
  const hidden = Math.max(0, Math.min(1, (crossed * direction + radius) / (2 * radius)));
  return { x, y, hidden };
}
