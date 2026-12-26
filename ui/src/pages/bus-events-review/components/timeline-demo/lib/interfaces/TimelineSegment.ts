import type { DemoEvent } from '../../../../lib/interfaces/DemoEvent';

// A stretch of a session's lane on the timeline, in which it was in one state, from the event that
// began it until the next one, or until now: when it began and ended (Date.now() times), whether
// it goes on (ongoing), and where it's drawn, from the lane's left edge and as a share of its
// width, both from 0 to 1. An event that isn't a session's state has no width.
export interface TimelineSegment {
  event: DemoEvent;
  from: number;
  to: number;
  ongoing: boolean;
  left: number;
  width: number;
}
