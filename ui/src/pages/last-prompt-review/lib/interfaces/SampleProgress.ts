import type { Step } from '@/lib/bridge.ts';

// A step Claude takes on the message a demo sends, as it is from a moment on (after, in
// ms from the send): under way, then done.
export interface SampleProgress {
  after: number;
  step: Step;
}
