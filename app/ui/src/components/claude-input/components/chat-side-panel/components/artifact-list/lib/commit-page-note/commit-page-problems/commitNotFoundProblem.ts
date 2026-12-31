import { CommitPageProblem } from './commitPageProblem.ts';

// git couldn't find the commit.
export class CommitNotFoundProblem extends CommitPageProblem {
  readonly text = 'not-found';
  readonly note = "Couldn't find this commit";
}
