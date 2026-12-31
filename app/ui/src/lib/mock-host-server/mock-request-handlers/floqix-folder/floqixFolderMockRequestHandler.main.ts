// Says what a project's .floqix folder has copies of: nothing, as a mock host keeps none of those
// it's sent.
import type { FloqixFolderContents } from '../../../../../../host/src/interfaces/FloqixFolderContents.ts';
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class FloqixFolderMockRequestHandler extends MockRequestHandler {
  private static readonly EMPTY: FloqixFolderContents = { skills: [], plugins: [], mcpServers: [] };

  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'floqixFolder' && !this.host.old;
  }

  handle() {
    return new MockRequestOutput({ result: FloqixFolderMockRequestHandler.EMPTY });
  }
}
