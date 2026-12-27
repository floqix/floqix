// Reads a file that Claude asks to write. A mock host has every file, each with the same text, but
// none in or named gone, so a test can have Claude create one too.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class ReadTextFileMockRequestHandler extends MockRequestHandler {
  private static readonly TEXT = 'One file on a mock host.\nEvery other has the same text.\n';

  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'readTextFile' && !this.host.old;
  }

  handle({ params }: MockRequestInput) {
    const isGone = (params.file ?? '').split('/').includes('gone');
    return new MockRequestOutput({ result: isGone ? { unavailable: 'not-found' } : { text: ReadTextFileMockRequestHandler.TEXT } });
  }
}
