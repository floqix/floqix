import { CommitPageProblem } from './commitPageProblem.ts';

// No remote-tracking branch contains the commit yet.
export class NotPushedProblem extends CommitPageProblem {
  readonly text = 'not-pushed';
  readonly note = 'Not pushed yet';
}
