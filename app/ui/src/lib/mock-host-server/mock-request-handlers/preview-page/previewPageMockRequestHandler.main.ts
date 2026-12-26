// Reads the page of a preview, which is the same one whatever file is asked for.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class PreviewPageMockRequestHandler extends MockRequestHandler {
  private static readonly PAGE = '<!doctype html><title>Mock page</title><h1>A page on a mock host</h1>';

  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'previewPage' && !this.host.old;
  }

  handle() {
    return new MockRequestOutput({ result: { html: PreviewPageMockRequestHandler.PAGE } });
  }
}
