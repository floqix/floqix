// Reads a page Claude made for you to look at (see PreviewPages).
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { PreviewPageRequestInput } from './previewPageRequestInput.ts';
import { PreviewPageRequestOutput } from './previewPageRequestOutput.ts';
import { PreviewPages } from './previewPages.ts';

export class PreviewPageRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'previewPage';
  }

  handle(given: RequestInput) {
    const input = new PreviewPageRequestInput(given);
    return new PreviewPageRequestOutput(PreviewPages.read(input.file));
  }
}
