// Nothing to answer but that git has removed the worktree, once it has.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class RemoveWorktreeRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['removeWorktree']['result']>;

  constructor(result: Promise<Requests['removeWorktree']['result']>) {
    super();
    this.result = result;
  }
}
