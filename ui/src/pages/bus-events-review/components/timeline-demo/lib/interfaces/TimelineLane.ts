import type { TimelineSegment } from './TimelineSegment';

// A lane of the timeline: a session's, or the one for every event that isn't a session's state,
// with its name, its host's, and its segments, the earliest first.
export interface TimelineLane {
  key: string;
  name: string;
  host?: string;
  segments: TimelineSegment[];
}
