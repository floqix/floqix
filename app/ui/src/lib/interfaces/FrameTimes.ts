import type { FrameScript } from './FrameScript.ts';

// What a long animation frame's time went on (see LongAnimationFrame): how long it took (ms),
// how much of that kept input waiting (blocking), how much went on style, layout and paint
// (drawing), and the code that ran 5ms or more in it (scripts).
export interface FrameTimes {
  ms: number;
  blocking: number;
  drawing: number;
  scripts: FrameScript[];
}
