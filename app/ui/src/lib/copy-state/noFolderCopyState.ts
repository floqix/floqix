import { CopyState } from './copyState.ts';

// The project's own folder isn't there, so neither is a copy, nor anywhere to put one.
export class NoFolderCopyState extends CopyState {
  readonly text = 'no-folder';
  readonly label = 'Folder not found';

  override note() {
    return '';
  }
}
