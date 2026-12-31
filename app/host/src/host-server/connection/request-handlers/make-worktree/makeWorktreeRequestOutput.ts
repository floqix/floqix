// The worktree, once git has made it.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class MakeWorktreeRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['makeWorktree']['result']>;

  constructor(later: Promise<Requests['makeWorktree']['result']>) {
    super();
    this.later = later;
  }
}
