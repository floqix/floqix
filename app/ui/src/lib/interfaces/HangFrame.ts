import type { FrameTimes } from './FrameTimes.ts';

// A long animation frame in a hang of the page, and how long after the hang's start it started,
// in ms, below 0 when it was under way already (see PageHangReport).
export interface HangFrame extends FrameTimes {
  msAfter: number;
}
