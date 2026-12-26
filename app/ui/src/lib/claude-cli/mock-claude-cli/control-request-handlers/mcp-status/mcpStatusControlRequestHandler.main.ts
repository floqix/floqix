// Answers with the MCP servers the mock claude has, as claude reports them: one of yours,
// whose prompt it lists as it initializes (see InitializeControlRequestHandler), its
// plugin's (see ReloadPluginsControlRequestHandler), and those of the project it works in,
// before it has connected to them.
import type { MockProject } from '../../mockProject.main.ts';
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';

export class McpStatusControlRequestHandler extends ControlRequestHandler {
  private static readonly SERVERS = [
    { name: 'calendar', status: 'connected', config: { type: 'stdio', command: 'calendar-mcp', args: [] }, scope: 'user' },
    { name: 'plugin:garden:weather', status: 'connected', config: { type: 'stdio', command: 'garden-weather', args: ['--town', 'Elm Street'] }, scope: 'dynamic' },
  ];

  private readonly project: MockProject;

  constructor(project: MockProject) {
    super();
    this.project = project;
  }

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'mcp_status';
  }

  handle() {
    return new ControlRequestOutput({ mcpServers: [...McpStatusControlRequestHandler.SERVERS, ...this.project.mcpServers()] });
  }
}
