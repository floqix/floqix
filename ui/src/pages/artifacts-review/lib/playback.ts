import { useState } from 'react';
import type { PlaybackState } from './interfaces/PlaybackState';
import { SampleSession } from './sampleSession';

// Steps a demo through the sample session (see SampleSession), one hook for each demo, so
// each plays on its own.
export class Playback {
  // Where a demo is in the session (see PlaybackState), from SampleSession.START. Only a
  // move on lights up what arrived at the step: one back, or from the start, doesn't.
  static usePlayback(): PlaybackState {
    const [place, setPlace] = useState({ step: SampleSession.START, forward: false });
    const last = SampleSession.STEPS.length - 1;

    function next() {
      setPlace((now) => ({ step: Math.min(now.step + 1, last), forward: now.step < last }));
    }

    function back() {
      setPlace((now) => ({ step: Math.max(now.step - 1, 0), forward: false }));
    }

    function startOver() {
      setPlace({ step: 0, forward: false });
    }

    return {
      step: place.step,
      count: SampleSession.STEPS.length,
      forward: place.forward,
      snapshot: SampleSession.at(place.step),
      next,
      back,
      startOver,
    };
  }
}
