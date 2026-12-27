import { PreviewPageProblem } from './previewPageProblem.ts';

// There's no such file.
export class PageNotFoundProblem extends PreviewPageProblem {
  readonly text = 'not-found';
  readonly status = 404;
  readonly browserText = "Floqix can't find this page: Claude may have moved or deleted it.";

  viewNote(shown: string) {
    return `Can't find ${shown}: Claude may have moved or deleted it.`;
  }
}
