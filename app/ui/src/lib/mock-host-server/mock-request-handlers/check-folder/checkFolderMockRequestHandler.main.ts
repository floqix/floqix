// Says what's at the folder a new project is to work in. A mock host has every folder, but
// none in or named gone, and a path whose last part has a dot in it, such as notes.txt, is
// a file there, so a test can have New project find each.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class CheckFolderMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'checkFolder' && !this.host.old;
  }

  handle({ params }: MockRequestInput) {
    const parts = (params.folder ?? '').split('/').filter(Boolean);
    if (parts.includes('gone')) return new MockRequestOutput({ result: { found: 'nothing' } });
    return new MockRequestOutput({ result: { found: parts.at(-1)?.includes('.') ? 'file' : 'folder' } });
  }
}
