// The worktree, once git has made it.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class MakeWorktreeRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['makeWorktree']['result']>;

  constructor(result: Promise<Requests['makeWorktree']['result']>) {
    super();
    this.result = result;
  }
}
