// Writes copies in the .floqix folder of a project.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import type { MockFloqixFolders } from '../../mockFloqixFolders.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class CopyToFloqixFolderMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;
  private readonly folders: MockFloqixFolders;

  constructor(host: MockHost, folders: MockFloqixFolders) {
    super();
    this.host = host;
    this.folders = folders;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'copyToFloqixFolder' && !this.host.old && !this.host.withoutCopies;
  }

  handle({ params: { folder = '', skills = [], plugins = [], mcpServers = [] } }: MockRequestInput) {
    this.folders.write(folder, { skills, plugins, mcpServers });
    return new MockRequestOutput();
  }
}
