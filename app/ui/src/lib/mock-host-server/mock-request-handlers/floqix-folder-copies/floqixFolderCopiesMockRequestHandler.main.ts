// Says how the copies asked for in the .floqix folder of a project are.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import type { MockFloqixFolders } from '../../mockFloqixFolders.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class FloqixFolderCopiesMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;
  private readonly folders: MockFloqixFolders;

  constructor(host: MockHost, folders: MockFloqixFolders) {
    super();
    this.host = host;
    this.folders = folders;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'floqixFolderCopies' && !this.host.old && !this.host.withoutCopies;
  }

  handle({ params }: MockRequestInput) {
    return new MockRequestOutput({ result: this.folders.copiesIn(params.folder ?? '', params.ids ?? []) });
  }
}
