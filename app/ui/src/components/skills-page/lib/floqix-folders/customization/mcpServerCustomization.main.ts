// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: an MCP server you've added to Claude Code, copied with all of its config, a token in
// it too, as Claude couldn't use the copy without it.
import type { CustomizationCopies } from '../../../../../../../host/src/protocol/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../../../../../../../host/src/protocol/interfaces/FloqixFolderContents.ts';
import type { McpServerCopy } from '../../../../../../../host/src/protocol/interfaces/McpServerCopy.ts';
import { CustomizationIds } from '../../../../../lib/customizationIds.ts';
import { Customization } from './customization.main.ts';

export class McpServerCustomization extends Customization {
  private readonly server: McpServerCopy;

  constructor(server: McpServerCopy) {
    super(CustomizationIds.ofMcpServer(server.name), server.name);
    this.server = server;
  }

  isIn({ mcpServers }: FloqixFolderContents) {
    return mcpServers.includes(this.name);
  }

  async copies(): Promise<CustomizationCopies> {
    return { skills: [], plugins: [], mcpServers: [this.server] };
  }
}
