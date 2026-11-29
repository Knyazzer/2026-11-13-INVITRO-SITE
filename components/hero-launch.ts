export type Point = { x: number; y: number };
export const unit = (n: number) => Math.max(0, Math.min(1, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function line(from: Point, to: Point, t: number): Point {
  return { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t) };
}

// The only curve is inside the manufactured chute. Outside its lip the
// flight are straight in page coordinates, at every scroll position.
export function downChute(outlet: Point, lip: Point, progress: number): Point {
  const u = unit(progress);
  return { x: mix(outlet.x, lip.x, u * u), y: mix(outlet.y, lip.y, u * (2 - u)) };
}

// A short time-based flight completes after the first small swipe, even when
// the finger stops. Both endpoints stay on the same sticky opening stage.
export function promoFlightProgress(elapsed:number,fullMotion:boolean) {
  const chuteMs=fullMotion?120:40,flightMs=fullMotion?580:160;
  return {chute:unit(elapsed/chuteMs),flight:unit((elapsed-chuteMs)/flightMs)};
}
