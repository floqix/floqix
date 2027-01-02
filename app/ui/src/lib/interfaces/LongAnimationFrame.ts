import type { FrameTimes } from './FrameTimes.ts';

// A long animation frame: a frame of the page's that took more than 50ms, during which it
// couldn't respond to you (see the Long Animation Frames API), with when it started (at, a
// performance.now() time).
export interface LongAnimationFrame extends FrameTimes {
  at: number;
}
