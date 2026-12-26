// Removes the git worktree of a fork (see Worktrees.remove).
import { Worktrees } from '../../../../worktrees/worktrees.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { RemoveWorktreeRequestInput } from './removeWorktreeRequestInput.ts';
import { RemoveWorktreeRequestOutput } from './removeWorktreeRequestOutput.ts';

export class RemoveWorktreeRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'removeWorktree';
  }

  handle(given: RequestInput) {
    const input = new RemoveWorktreeRequestInput(given);
    return new RemoveWorktreeRequestOutput(Worktrees.remove(input.folder).then(() => ({})));
  }
}
