import { CopyState } from './copyState.ts';

// You've turned it off in the project, so there's no copy, and nor would there be after a resync.
export class OffCopyState extends CopyState {
  readonly text = 'off';
  readonly label = 'Off';

  override reason() {
    return 'Turned off in the project';
  }
}
