// Its imports come with their extension, so the tests that load the files using it, which
// Node runs, can load it.
import { CommitNotFoundProblem } from './commitNotFoundProblem.ts';
import type { CommitPageProblem } from './commitPageProblem.ts';
import { NoRemoteProblem } from './noRemoteProblem.ts';
import { NotPushedProblem } from './notPushedProblem.ts';

// Every reason there's no page on the web for a commit (see CommitPageProblem), and which
// one the main process means by its text.
export class CommitPageProblems {
  // git not finding the commit, which also stands in for a reason this app doesn't know.
  private static readonly NOT_FOUND = new CommitNotFoundProblem();

  static readonly ALL: readonly CommitPageProblem[] = [new NotPushedProblem(), new NoRemoteProblem(), CommitPageProblems.NOT_FOUND];

  // The reason whose text is text.
  static of(text: string) {
    return CommitPageProblems.ALL.find((problem) => problem.text === text) ?? CommitPageProblems.NOT_FOUND;
  }
}
