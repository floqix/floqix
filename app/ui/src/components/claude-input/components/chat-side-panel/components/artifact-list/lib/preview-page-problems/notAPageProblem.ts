import { PreviewPageProblem } from './previewPageProblem.ts';

// The file isn't a page, one whose name ends in .html or .htm.
export class NotAPageProblem extends PreviewPageProblem {
  readonly text = 'not-a-page';
  readonly status = 502;
  readonly browserText = "This isn't a page: its name doesn't end in .html or .htm.";

  viewNote(shown: string) {
    return `${shown} isn't a page: its name doesn't end in .html or .htm.`;
  }
}
