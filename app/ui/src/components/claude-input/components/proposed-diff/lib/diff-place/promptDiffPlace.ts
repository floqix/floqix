import { DiffPlace } from './diffPlace.ts';

// The permission prompt, where the diff is a box of its own, which scrolls past six lines. A line too
// long for it goes on past its right edge, with every line as wide as the longest, so that each
// one's band is as wide as the rest.
export class PromptDiffPlace extends DiffPlace {
  readonly frame = 'rounded-lg border border-border';
  readonly box = 'max-h-32';
  readonly inset = 'px-2.5';
  readonly wrap = 'w-max min-w-full whitespace-pre';
  readonly focusable = false;
}
