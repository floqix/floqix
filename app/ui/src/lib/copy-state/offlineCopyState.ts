import { CopyState } from './copyState.ts';

// Floqix can't reach the project's container or SSH host, so there's no telling how the copy is.
// It isn't an error, so it's grey.
export class OfflineCopyState extends CopyState {
  readonly text = 'offline';
  readonly label = 'Offline';
}
