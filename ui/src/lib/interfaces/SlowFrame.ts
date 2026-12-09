import type { FrameScript } from './FrameScript.ts';

// A frame of the page's that took more than 50ms, during which it couldn't answer you
// (see the Long Animation Frames API): when it started (at, a performance.now() time),
// how long it took (ms), how much of that kept input waiting (blocking), how much went on
// style, layout and paint (drawing), and the code that ran 5ms or more in it (scripts).
export interface SlowFrame {
  at: number;
  ms: number;
  blocking: number;
  drawing: number;
  scripts: FrameScript[];
}
