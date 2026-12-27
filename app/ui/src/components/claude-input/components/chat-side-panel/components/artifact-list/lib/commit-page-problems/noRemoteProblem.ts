import { CommitPageProblem } from './commitPageProblem.ts';

// The commit's repository has no remote on the web.
export class NoRemoteProblem extends CommitPageProblem {
  readonly text = 'no-remote';
  readonly note = 'No remote to open it on';
}
