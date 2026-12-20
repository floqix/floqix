import type { DemoSnapshot } from './DemoSnapshot.ts';

// Where a demo is in the sample session (see Playback.usePlayback): the step it shows, of
// how many (count), what it shows there (snapshot), and whether it got there by moving on
// (forward), when what arrived at the step lights up. next, back and startOver move it.
export interface PlaybackState {
  step: number;
  count: number;
  forward: boolean;
  snapshot: DemoSnapshot;
  next: () => void;
  back: () => void;
  startOver: () => void;
}
