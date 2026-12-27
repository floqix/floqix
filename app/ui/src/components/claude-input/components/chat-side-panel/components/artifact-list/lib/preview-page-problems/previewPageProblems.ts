// Its imports come by their path rather than through @/, and with their extension, so the
// main process and its tests, which Node runs, can load it.
import { HostOfflineProblem } from './hostOfflineProblem.ts';
import { HostOutdatedProblem } from './hostOutdatedProblem.ts';
import { NotAPageProblem } from './notAPageProblem.ts';
import { PageNotFoundProblem } from './pageNotFoundProblem.ts';
import { PageTooBigProblem } from './pageTooBigProblem.ts';
import type { PreviewPageProblem } from './previewPageProblem.ts';

// Every reason a preview's page can't be shown (see PreviewPageProblem), and which one the
// main process, or a host, means by its text.
export class PreviewPageProblems {
  // There being no such file, which also stands in for a reason this app doesn't know.
  private static readonly NOT_FOUND = new PageNotFoundProblem();

  static readonly ALL: readonly PreviewPageProblem[] = [
    PreviewPageProblems.NOT_FOUND,
    new NotAPageProblem(),
    new PageTooBigProblem(),
    new HostOfflineProblem(),
    new HostOutdatedProblem(),
  ];

  // The reason whose text is text.
  static of(text: string) {
    return PreviewPageProblems.ALL.find((problem) => problem.text === text) ?? PreviewPageProblems.NOT_FOUND;
  }
}
