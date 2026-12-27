import type { Host } from '../../../../../../../../lib/bridge.ts';
import { PreviewPageProblem } from './previewPageProblem.ts';

// The file is bigger than the side panel shows, 20 MB.
export class PageTooBigProblem extends PreviewPageProblem {
  readonly text = 'too-big';
  readonly status = 502;
  readonly browserText = 'This page is over 20 MB, too big to show from another machine.';

  viewNote(shown: string, host?: Host) {
    return `${shown} is over 20 MB, too big to show here.${host ? '' : ' Open it in your browser instead.'}`;
  }
}
