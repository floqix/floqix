import type { ProjectCopy } from '../../components/skills-page/lib/project-copies/interfaces/ProjectCopy.ts';
import { CopyState } from './copyState.ts';

// A copy that's the same as yours, which needs nothing of you.
export class SyncedCopyState extends CopyState {
  readonly text = 'synced';
  readonly label = 'Synced';
  override readonly separator = ' ';

  // As in "Synced 6d ago".
  override note(_copy: ProjectCopy, age: string) {
    return age;
  }
}
