// Nothing to answer but that git has removed the worktree, once it has.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class RemoveWorktreeRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['removeWorktree']['result']>;

  constructor(later: Promise<Requests['removeWorktree']['result']>) {
    super();
    this.later = later;
  }
}
