import type { Interaction } from './Interaction.ts';
import type { LongAnimationFrame } from './LongAnimationFrame.ts';
import type { Render } from './Render.ts';
import type { ChannelTraffic } from './ChannelTraffic.ts';

// What the page has measured since it loaded or was last cleared (since, a
// performance.now() time, and sinceDate, the same as a Date.now() time), the latest
// last: how many keys you pressed (keys) and clicks you made (clicks), and of those, the
// ones that took 16ms or more (interactions, see Interaction); the long animation frames
// (see LongAnimationFrame); and the renders (see Render), of which the latest RENDERS (in
// pagePerformance.ts) are kept, and renderTotals has every one: how many times each part
// rendered, its time in all and its slowest. Whether the browser measures interactions
// and frames at all is in interactionsMeasured and framesMeasured. trafficStart is what
// had passed between the page and the main process at the start (see ChannelTraffic),
// empty when the main process couldn't say.
export interface PageMeasures {
  since: number;
  sinceDate: number;
  keys: number;
  clicks: number;
  interactions: Interaction[];
  frames: LongAnimationFrame[];
  renders: Render[];
  renderTotals: Map<string, { count: number; ms: number; slowest: number }>;
  interactionsMeasured: boolean;
  framesMeasured: boolean;
  trafficStart: ChannelTraffic[];
}
