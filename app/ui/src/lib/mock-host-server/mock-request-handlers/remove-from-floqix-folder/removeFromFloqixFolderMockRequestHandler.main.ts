// Deletes copies in the .floqix folder of a project.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import type { MockFloqixFolders } from '../../mockFloqixFolders.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class RemoveFromFloqixFolderMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;
  private readonly folders: MockFloqixFolders;

  constructor(host: MockHost, folders: MockFloqixFolders) {
    super();
    this.host = host;
    this.folders = folders;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'removeFromFloqixFolder' && !this.host.old && !this.host.withoutCopies;
  }

  handle({ params: { folder = '', ids = [] } }: MockRequestInput) {
    this.folders.remove(folder, ids);
    return new MockRequestOutput();
  }
}
