import { OutOfSyncCopyState } from './outOfSyncCopyState.ts';

// The copy differs from yours, and Floqix has no record of what it wrote there, as it was made by
// a version from before it kept one, so there's no telling which of the two has changed.
export class DifferentCopyState extends OutOfSyncCopyState {
  readonly text = 'different';
}
