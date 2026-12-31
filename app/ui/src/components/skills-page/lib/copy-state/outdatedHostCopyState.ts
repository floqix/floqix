import type { ProjectCopy } from '../ProjectCopy.ts';
import { CopyState } from './copyState.ts';

// The host server in the project's container or on its SSH host is from before it could say how
// the copies there are, so there's no telling until it's updated.
export class OutdatedHostCopyState extends CopyState {
  readonly text = 'outdated';
  readonly label = "Can't check";

  override reason({ host }: ProjectCopy) {
    return `Update ${host?.name ?? 'its host'} on the Hosts page`;
  }
}
