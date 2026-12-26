import { useSyncExternalStore } from 'react';
import type { SampleChange } from './interfaces/SampleChange.ts';
import { SampleChanges } from './sample-changes/sampleChanges.ts';

// The change picked over any one of the demos: they're drawn apart, so this keeps the pick for
// them all, and every option is tried on the same change.
export class SamplePick {
  private static picked: SampleChange = SampleChanges.ALL[0];
  private static readonly listeners = new Set<() => void>();

  // The change picked now, for a component that draws again when another is.
  static useSample() {
    return useSyncExternalStore(SamplePick.subscribe, SamplePick.current);
  }

  static pick(sample: SampleChange) {
    SamplePick.picked = sample;
    for (const listener of SamplePick.listeners) listener();
  }

  private static readonly subscribe = (listener: () => void) => {
    SamplePick.listeners.add(listener);
    return () => {
      SamplePick.listeners.delete(listener);
    };
  };

  private static readonly current = () => SamplePick.picked;
}
