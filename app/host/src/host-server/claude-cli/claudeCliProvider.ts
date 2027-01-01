// Gives the host server the claude that it starts, as ClaudeCli, so that nothing else knows which
// it is: the one that's installed, or a mock of it in a test of the whole program, which starts
// the server with HOST_SERVER_MOCK_CLAUDE (see ServerSettings).
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import type { ClaudeCli } from './claudeCli.ts';
import { MockClaudeCli } from './mock-claude-cli/mockClaudeCli.ts';
import { RealClaudeCli } from './realClaudeCli.ts';

export class ClaudeCliProvider {
  // The claude at program, which the app gives on the local machine, or without it, the one on the
  // PATH.
  static get(program?: string): ClaudeCli {
    return ServerSettings.MOCK_CLAUDE ? new MockClaudeCli() : new RealClaudeCli(program);
  }
}
