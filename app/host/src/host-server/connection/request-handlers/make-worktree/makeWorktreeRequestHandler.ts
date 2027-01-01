// Makes the git worktree of a fork (see Worktrees.make).
import { Worktrees } from '../../../../worktrees/worktrees.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { MakeWorktreeRequestInput } from './makeWorktreeRequestInput.ts';
import { MakeWorktreeRequestOutput } from './makeWorktreeRequestOutput.ts';

export class MakeWorktreeRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'makeWorktree';
  }

  handle(given: RequestInput) {
    const input = new MakeWorktreeRequestInput(given);
    return new MakeWorktreeRequestOutput(Worktrees.make(input.folder));
  }
}
