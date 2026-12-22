// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers that come with the app, its system MCP servers, which every
// chat's claude starts with (see TabClaude in claude-input's lib/tabClaude.main.ts), as
// the Skills page lists them. For now there's one, floqix, which gives Claude the tool to
// report what it made in the chat (see ArtifactServer in claude-input's
// lib/artifactServer.main.ts).
import type { McpServer } from '../../../lib/bridge.ts';
import { ArtifactServer } from '../../claude-input/lib/artifactServer.main.ts';

export class SystemMcpServers {
  // What the Skills page calls where a system MCP server is, under its name in its
  // details, as for a system skill.
  private static readonly PLACE = 'Comes with Floqix';

  // The system MCP servers, A to Z: each always there, as the app answers it itself, with
  // what it's for and what its tools do.
  static list(): McpServer[] {
    return [
      {
        name: ArtifactServer.NAME,
        status: 'connected',
        scope: 'system',
        place: SystemMcpServers.PLACE,
        transport: 'app',
        runs: '',
        tools: [{ name: ArtifactServer.TOOL, description: ArtifactServer.TOOL_DESCRIPTION }],
        description: ArtifactServer.DESCRIPTION,
      },
    ];
  }
}
