import type { Host } from '../../../../../../../../lib/bridge.ts';

// Why a page Claude made for you to look at, a preview, can't be shown (see unavailable in
// PreviewPage): as the main process sends it (text); the HTTP status, and the words, that
// a browser gets in the page's place when it's opened there (see PreviewServer); and what
// the side panel's view of it says instead (see PreviewView). Each reason is a class of its
// own (see PreviewPageProblems).
export abstract class PreviewPageProblem {
  abstract readonly text: string;
  abstract readonly status: number;
  abstract readonly browserText: string;

  // What the view says in place of the page, of the file it reads (shown, as the view names
  // it), on host when the chat works on one; or '' when it says nothing.
  abstract viewNote(shown: string, host?: Host): string;
}
