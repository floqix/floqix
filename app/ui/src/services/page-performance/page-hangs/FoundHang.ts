import type { LongAnimationFrame } from '../../../lib/interfaces/LongAnimationFrame.ts';
import type { TimedInteraction } from '../interfaces/TimedInteraction.ts';

// A hang of the page, as PageHangs finds it: when it started (at, a performance.now() time)
// and how long it took (ms); the click or the key that took so long to show (interaction),
// left out for a long frame that none waited for; the long frames that it waited for (frames);
// and how many other slow clicks and keys waited for no more than those (others).
export interface FoundHang {
  at: number;
  ms: number;
  interaction?: TimedInteraction;
  frames: LongAnimationFrame[];
  others: number;
}
