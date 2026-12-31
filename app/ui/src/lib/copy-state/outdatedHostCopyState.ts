import type { ProjectCopy } from '../../components/skills-page/lib/project-copies/interfaces/ProjectCopy.ts';
import { CopyState } from './copyState.ts';

// The host server in the project's container or on its SSH host is from before claude there loaded
// the copies, so there are none to check until it's updated.
export class OutdatedHostCopyState extends CopyState {
  readonly text = 'outdated';
  readonly label = "Can't check";

  override reason({ host }: ProjectCopy) {
    return `Update ${host?.name ?? 'its host'} on the Hosts page`;
  }
}
